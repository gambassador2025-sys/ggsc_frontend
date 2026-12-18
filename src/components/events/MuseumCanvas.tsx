import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { COMMUNITY_MOMENT } from "./museumExhibits";
import { COLORS, buildBell, buildCurtain, buildDoorWall, buildFoyerFloor, buildTerminal, glowTexture } from "./museumProps";
import { buildRoom, dominantHue, makeShared, type RoomBuild } from "./roomsBuild";
import { buildBeats, locate, type Beat } from "./tourTimeline";
import { EVENTS, LAST_ROOM, PLACEMENTS, ROOM, ROOM_COUNT, TOTAL_LEN, toWorld } from "./tourData";

export type PickEvent = { kind: "poster"; index: number } | { kind: "photo"; room: number; index: number } | { kind: "terminal" };

interface MuseumCanvasProps {
  /** the tall element whose scroll position drives the tour */
  wrapRef: React.RefObject<HTMLElement | null>;
  bubbleRef: React.RefObject<HTMLDivElement | null>;
  progressRef: React.RefObject<HTMLDivElement | null>;
  inspected: PickEvent | null;
  onPick: (e: PickEvent) => void;
  onBeat: (index: number) => void;
  onColor: (room: number, hex: string) => void;
  onReady: () => void;
  onError: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => x * x * (3 - 2 * x);
const seg = (t: number, a: number, b: number) => ease(clamp01((t - a) / (b - a)));
const damp = (cur: number, target: number, lambda: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const dampAngle = (cur: number, target: number, lambda: number, dt: number) => {
  const d = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
  return cur + d * (1 - Math.exp(-lambda * dt));
};
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Intro timeline (seconds)
const T = {
  walkEnd: 2.3,
  turnEnd: 2.9,
  raiseEnd: 3.4,
  pullEnd: 5.0,
  releaseEnd: 5.5,
  toBellEnd: 6.9,
  hoverEnd: 7.4,
  pressEnd: 7.9,
  doorStart: 8.0,
  doorEnd: 9.6,
  tourStart: 9.2,
};
const GUIDE_HEIGHT = 1.55;
const FOYER_GUIDE_Z = 0.8;
const ROPE_ANCHOR = new THREE.Vector3(2.35, 5.25, 0.85);
const ROPE_REST = new THREE.Vector3(2.35, 0.95, 1.12);
const BELL_POS = new THREE.Vector3(-2.65, 0, 1.25);
/** How fast the scroll position is allowed to be followed, in screen heights per second: it can never jump */
const MAX_SPEED = 5;

const isRightArm = (name: string) => /(Shoulder|UpperArm|LowerArm|Middle\d|Thumb\d?|Index\d?|Ring\d)R\./.test(name);

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
  });
}

async function loadScaled(src: string, maxDim: number) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  const k = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

export default function MuseumCanvas({ wrapRef, bubbleRef, progressRef, inspected, onPick, onBeat, onColor, onReady, onError }: MuseumCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef({ onPick, onBeat, onColor, onReady, onError });
  const inspectedRef = useRef<PickEvent | null>(inspected);
  const wakeRef = useRef<() => void>(() => undefined);
  useEffect(() => {
    cbRef.current = { onPick, onBeat, onColor, onReady, onError };
  }, [onPick, onBeat, onColor, onReady, onError]);
  useEffect(() => {
    inspectedRef.current = inspected;
    wakeRef.current();
  }, [inspected]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const canHover = window.matchMedia("(hover: hover)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !coarse, powerPreference: "high-performance" });
    } catch {
      cbRef.current.onError();
      return;
    }
    let pixelRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;outline:none";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.void);
    scene.fog = new THREE.Fog(COLORS.void, 16, 46);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.44;
    const camera = new THREE.PerspectiveCamera(42, 1, 0.2, 60);

    // ---------- Lights (physics-oriented museum gallery lighting + IBL reflections) ----------
    scene.add(new THREE.HemisphereLight(0xcdd9ea, 0x453222, 0.9));
    const key = new THREE.DirectionalLight(0xffe7c6, 0.95);
    key.position.set(3, 8, 6);
    scene.add(key);
    const foyerLight = new THREE.PointLight(0xffdfb0, 48, 18, 2);
    foyerLight.position.set(0, 4.4, 4.5);
    scene.add(foyerLight);
    const roomLight = new THREE.PointLight(0xffe8c4, 62, 19, 2);
    roomLight.position.set(0, 4.4, -4.7);
    scene.add(roomLight);
    const exhibitLight = new THREE.PointLight(0xffe2ad, 26, 9, 2);
    exhibitLight.position.set(0, 3.8, -4.7);
    scene.add(exhibitLight);

    // ---------- World ----------
    const world = new THREE.Group();
    scene.add(world);
    const foyerFloor = buildFoyerFloor();
    foyerFloor.position.y = -0.004;
    world.add(foyerFloor);
    const doorWall = buildDoorWall();
    world.add(doorWall.group);
    const curtain = buildCurtain();
    curtain.group.position.z = 0.48;
    world.add(curtain.group);
    const bell = buildBell();
    bell.group.position.copy(BELL_POS);
    world.add(bell.group);

    const glowMap = glowTexture();
    const shared = makeShared(glowMap);
    const rooms: RoomBuild[] = [];
    const centers: THREE.Vector3[] = [];
    for (let i = 0; i < ROOM_COUNT; i++) {
      const ex = EVENTS[i] ?? null;
      const room = buildRoom(i, shared, ex, EVENTS[i + 1]?.event?.title ?? "The Archive", i === LAST_ROOM ? 1 : Math.min(6, ex?.moments.length ?? 0));
      const hsl = { h: 0, s: 0, l: 0 };
      new THREE.Color(ex?.event?.accentColor ?? "#c9a24a").getHSL(hsl, THREE.SRGBColorSpace);
      cbRef.current.onColor(i, room.setHue(i === LAST_ROOM ? 222 : hsl.h * 360, i === LAST_ROOM ? 45 : hsl.s * 100));
      room.group.visible = i < 2;
      world.add(room.group);
      rooms.push(room);
      const [cx, cz] = toWorld(PLACEMENTS[i], 0, -ROOM.L / 2);
      centers.push(v3(cx, 0, cz));
    }
    document.fonts?.ready.then(() => shared.plates.forEach((d) => d()));

    const terminal = buildTerminal(EVENTS.length, EVENTS.length, LAST_ROOM);
    terminal.group.position.set(0, 0, -ROOM.L + 1.3);
    terminal.screen.userData = { terminal: true };
    rooms[LAST_ROOM].group.add(terminal.group);

    // Side curtain pull rope with tassel & brass stage pulley wheel
    const ropeMat = new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.72, metalness: 0.14 });
    const pulleyMat = new THREE.MeshStandardMaterial({ color: COLORS.brass, roughness: 0.44, metalness: 0.72 });
    const pulley = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 20), pulleyMat);
    pulley.rotation.y = Math.PI / 2;
    pulley.position.copy(ROPE_ANCHOR);
    world.add(pulley);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), ropeMat);
    const tassel = new THREE.Group();
    const tBall = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), ropeMat);
    const tCone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), ropeMat);
    tCone.position.y = -0.14;
    tCone.rotation.x = Math.PI;
    tassel.add(tBall, tCone);
    world.add(rope, tassel);
    const ropeEnd = ROPE_REST.clone();
    const setRope = () => {
      const dir = ropeEnd.clone().sub(ROPE_ANCHOR);
      const len = dir.length();
      rope.position.copy(ROPE_ANCHOR).addScaledVector(dir, 0.5);
      rope.scale.set(1, len, 1);
      rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      tassel.position.copy(ropeEnd);
    };
    setRope();

    // ---------- Guide (loaded async) ----------
    // hierarchy: root (world position) -> mirror (which hand is raised) -> yaw -> model
    const guideRoot = new THREE.Group();
    const guideMirror = new THREE.Group();
    const guideYaw = new THREE.Group();
    guideMirror.add(guideYaw);
    guideRoot.add(guideMirror);
    // Soft contact shadow disc grounding the floating guide
    const shadowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g2 = c.getContext("2d")!;
      const gr = g2.createRadialGradient(64, 64, 6, 64, 64, 62);
      gr.addColorStop(0, "rgba(4,8,16,0.52)");
      gr.addColorStop(0.55, "rgba(4,8,16,0.22)");
      gr.addColorStop(1, "rgba(4,8,16,0)");
      g2.fillStyle = gr;
      g2.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const guideShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    guideShadow.rotation.x = -Math.PI / 2;
    guideShadow.position.y = 0.015;
    guideRoot.add(guideShadow);
    guideRoot.visible = false;
    world.add(guideRoot);

    let mixer: THREE.AnimationMixer | null = null;
    let idleA: THREE.AnimationAction | null = null;
    let walkA: THREE.AnimationAction | null = null;
    let walkArmA: THREE.AnimationAction | null = null;
    let poseA: THREE.AnimationAction | null = null;
    let yesA: THREE.AnimationAction | null = null;
    let greetA: THREE.AnimationAction | null = null;
    let thumbsA: THREE.AnimationAction | null = null;
    let danceA: THREE.AnimationAction | null = null;
    let hand: THREE.Object3D | null = null;

    // ---------- State ----------
    const S = {
      curtainK: 0,
      doorK: 0,
      bellPress: 0,
      ringT: 1,
      holdingRope: false,
      cam: new THREE.Vector3(0, 1.9, 7.4),
      look: new THREE.Vector3(0, 2.4, 0),
      g: { x: 5.2, z: FOYER_GUIDE_Z, omega: -Math.PI / 2, mirror: 1 as 1 | -1, walkW: 0, armW: 0, armT: 0, greetW: 0, thumbsW: 0, danceW: 0, nodW: 0, hopY: 0 },
      px: 0,
      py: 0,
      pxT: 0,
      pyT: 0,
      beat: -1,
      y: 0,
      yReady: false,
    };

    const layout = { w: 1, h: 1, portrait: false };
    let beats: Beat[] = buildBeats(false);
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      layout.w = w;
      layout.h = h;
      const portrait = w / h < 0.85;
      if (portrait !== layout.portrait) {
        layout.portrait = portrait;
        beats = buildBeats(portrait);
      }
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = portrait ? 62 : 45;
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };

    // ---------- Intro (driven by scroll, not by a clock) ----------
    let curtainShown = 0;
    const applyIntro = (t: number) => {
      const g = S.g;
      g.mirror = 1;
      if (t < T.walkEnd) {
        g.x = lerp(5.2, 2.75, seg(t, 0.2, T.walkEnd));
        g.walkW = t > 0.2 ? 1 : 0;
        g.omega = -Math.PI / 2;
      } else if (t < T.releaseEnd - 0.2) {
        g.x = 2.75;
        g.walkW = 0;
        g.omega = lerp(-Math.PI / 2, -0.45, seg(t, T.walkEnd, T.turnEnd));
      } else if (t < T.toBellEnd) {
        g.x = lerp(2.75, -2.0, seg(t, T.releaseEnd - 0.2, T.toBellEnd));
        g.walkW = 1;
        g.omega = -Math.PI / 2;
      } else {
        g.x = -2.0;
        g.walkW = 0;
        g.omega = lerp(-Math.PI / 2, 0.25, seg(t, T.toBellEnd, T.toBellEnd + 0.5));
      }
      g.z = FOYER_GUIDE_Z;

      if (t < T.releaseEnd) {
        g.armW = seg(t, T.walkEnd, T.walkEnd + 0.4) * (1 - seg(t, T.pullEnd, T.releaseEnd));
        g.armT = t < T.raiseEnd ? lerp(0, 0.32, seg(t, T.turnEnd - 0.2, T.raiseEnd)) : lerp(0.32, 0.12, seg(t, T.raiseEnd, T.pullEnd));
        S.holdingRope = t > T.turnEnd && t < T.pullEnd;
      } else {
        S.holdingRope = false;
        const hover = seg(t, T.toBellEnd, T.hoverEnd);
        const press = Math.sin(Math.PI * clamp01((t - T.hoverEnd) / (T.pressEnd - T.hoverEnd)));
        g.armW = hover * (1 - seg(t, T.pressEnd + 0.1, T.pressEnd + 0.6));
        g.armT = 0.22 - 0.03 * press;
        S.bellPress = press;
        if (press > 0.9 && S.ringT >= 1) S.ringT = 0;
      }
      if (t < T.releaseEnd) S.bellPress = 0;
      g.greetW = t > T.pressEnd + 0.05 ? 1 : 0;
      g.hopY = S.bellPress * 0.14;

      S.curtainK = seg(t, T.raiseEnd + 0.15, T.pullEnd + 0.45);
      S.doorK = seg(t, T.doorStart, T.doorEnd);

      const ropePan = seg(t, T.walkEnd - 0.4, T.turnEnd) * (1 - seg(t, T.releaseEnd, T.toBellEnd));
      const bellPan = seg(t, T.toBellEnd - 0.6, T.hoverEnd) * (1 - seg(t, T.doorStart, T.doorEnd));
      const focusX = ropePan * 0.85 - bellPan * 0.65;
      S.cam.set(focusX * 0.45 + Math.sin(t * 0.3) * 0.05, 1.9, 7.4 - seg(t, 0, T.doorEnd) * 0.9);
      S.look.set(focusX, 2.4, 0);
    };

    // ---------- Assets ----------
    let disposed = false;
    const loader = new GLTFLoader();

    loader.loadAsync("/models/ggsc-guide-v2.glb").then(
      (gltf) => {
        if (disposed) {
          disposeTree(gltf.scene);
          return;
        }
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const s = GUIDE_HEIGHT / (box.max.y - box.min.y);
        model.scale.setScalar(s);
        model.position.y = -box.min.y * s;
        guideYaw.add(model);
        hand = model.getObjectByName("Palm2R") ?? null;

        const find = (n: string) => gltf.animations.find((a) => a.name === n)!;
        const walk = find("Walking");
        const wave = find("Wave");
        const yes = find("Yes");
        const thumbs = find("ThumbsUp");
        const dance = find("Dance");
        mixer = new THREE.AnimationMixer(model);
        idleA = mixer.clipAction(find("Idle"));
        walkA = mixer.clipAction(new THREE.AnimationClip("walkBody", walk.duration, walk.tracks.filter((t) => !isRightArm(t.name))));
        walkArmA = mixer.clipAction(new THREE.AnimationClip("walkArm", walk.duration, walk.tracks.filter((t) => isRightArm(t.name))));
        poseA = mixer.clipAction(new THREE.AnimationClip("pose", wave.duration, wave.tracks.filter((t) => isRightArm(t.name))));
        poseA.timeScale = 0;
        yesA = mixer.clipAction(new THREE.AnimationClip("yesNod", yes.duration, yes.tracks.filter((t) => !isRightArm(t.name))));
        yesA.setLoop(THREE.LoopOnce, 1);
        yesA.clampWhenFinished = false;
        greetA = mixer.clipAction(wave);
        thumbsA = mixer.clipAction(thumbs);
        danceA = mixer.clipAction(new THREE.AnimationClip("softDance", dance.duration, dance.tracks.filter((t) => !isRightArm(t.name))));
        for (const a of [idleA, walkA, walkArmA, poseA, greetA, thumbsA, danceA]) {
          a.setEffectiveWeight(a === idleA ? 1 : 0);
          a.play();
        }
        yesA.setEffectiveWeight(0);
        guideRoot.visible = true;
        cbRef.current.onReady();
        queueFrame();
      },
      () => {
        cbRef.current.onReady();
        queueFrame();
      }
    );

    // Lamps: two on the archive terminal table, one on each room's pedestal
    loader.loadAsync("/models/pavilion-lamp-lite.glb").then(
      (gltf) => {
        if (disposed) {
          disposeTree(gltf.scene);
          return;
        }
        gltf.scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
          if (m && m.transmission) {
            m.transmission = 0;
            m.transparent = true;
            m.opacity = 0.8;
          }
        });
        let first = true;
        const place = (parent: THREE.Object3D, x: number, y: number, z: number) => {
          const lamp = first ? gltf.scene : gltf.scene.clone();
          first = false;
          lamp.scale.setScalar(1.5);
          lamp.position.set(x, y, z);
          parent.add(lamp);
        };
        for (const x of [-0.78, 0.78]) place(rooms[LAST_ROOM].group, x, 0.86, -ROOM.L + 1.3);
        for (const r of rooms) if (r.lampSpot) place(r.group, r.lampSpot.x, 0.88, r.lampSpot.z);
        queueFrame();
      },
      () => undefined
    );

    // Posters load one at a time; each room's colour comes from its poster
    const maxDim = coarse ? 720 : 1024;
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const mkTex = (c: HTMLCanvasElement) => {
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return tex;
    };
    (async () => {
      for (const r of rooms) {
        if (disposed) return;
        if (!r.poster) continue;
        try {
          const c = await loadScaled(EVENTS[r.index].event!.poster, maxDim);
          if (disposed) return;
          r.poster.mat.map = mkTex(c);
          r.poster.mat.color.setScalar(0);
          r.poster.mat.needsUpdate = true;
          r.fade[0].ready = true;
          const hue = dominantHue(c);
          if (hue) cbRef.current.onColor(r.index, r.setHue(hue.h, hue.s));
          queueFrame();
        } catch {
          r.poster.mat.color.set("#2a3550");
        }
        await new Promise((res) => setTimeout(res, 120));
      }
    })();

    // Photo-wall pictures load only when the tour gets near their room
    const photoLoaded = new Set<number>();
    const photoQueue: number[] = [];
    let photoBusy = false;
    const pumpPhotos = async () => {
      if (photoBusy) return;
      photoBusy = true;
      while (photoQueue.length && !disposed) {
        const ri = photoQueue.shift()!;
        const r = rooms[ri];
        const moments = ri === LAST_ROOM ? [COMMUNITY_MOMENT] : EVENTS[ri].moments;
        for (let k = 0; k < r.photos.length; k++) {
          try {
            const c = await loadScaled(moments[k].src, coarse ? 512 : 640);
            if (disposed) return;
            const slot = r.photos[k];
            const tex = mkTex(c);
            const want = slot.w / slot.h;
            const have = c.width / c.height;
            if (have > want) {
              tex.repeat.x = want / have;
              tex.offset.x = (1 - tex.repeat.x) / 2;
            } else {
              tex.repeat.y = have / want;
              tex.offset.y = (1 - tex.repeat.y) / 2;
            }
            slot.mat.map = tex;
            slot.mat.color.setScalar(0);
            slot.mat.needsUpdate = true;
            r.fade[(r.poster ? 1 : 0) + k].ready = true;
            queueFrame();
          } catch {
            /* keep the placeholder */
          }
          await new Promise((res) => setTimeout(res, 90));
        }
      }
      photoBusy = false;
    };
    const ensureNear = (room: number) => {
      for (const ri of [room, room + 1]) {
        if (ri < 0 || ri >= ROOM_COUNT || photoLoaded.has(ri) || !rooms[ri].photos.length) continue;
        photoLoaded.add(ri);
        photoQueue.push(ri);
      }
      void pumpPhotos();
    };

    // ---------- Interaction ----------
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (clientX: number, clientY: number): PickEvent | null => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const targets: THREE.Object3D[] = [];
      for (const room of rooms) {
        if (!room.group.visible) continue;
        if (room.poster) targets.push(room.poster.mesh);
        for (const p of room.photos) targets.push(p.mesh);
      }
      if (rooms[LAST_ROOM].group.visible) targets.push(terminal.screen);
      const hit = raycaster.intersectObjects(targets, false)[0];
      if (!hit) return null;
      const u = hit.object.userData;
      if (u.terminal) return { kind: "terminal" };
      if (typeof u.poster === "number") return { kind: "poster", index: u.poster };
      if (typeof u.photo === "number") {
        const room = rooms.find((rm) => rm.photos.some((p) => p.mesh === hit.object));
        if (room) return { kind: "photo", room: room.index, index: u.photo };
      }
      return null;
    };
    const pickKey = (p: PickEvent | null) => (p ? (p.kind === "photo" ? `photo:${p.room}:${p.index}` : p.kind === "poster" ? `poster:${p.index}` : "terminal") : "");

    let hoverKey = "";
    let hoverDirty = false;
    let hoverX = 0;
    let hoverY = 0;
    let down: { x: number; y: number; t: number } | null = null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = renderer.domElement.getBoundingClientRect();
      S.pxT = ((e.clientX - r.left) / r.width) * 2 - 1;
      S.pyT = -(((e.clientY - r.top) / r.height) * 2 - 1);
      hoverX = e.clientX;
      hoverY = e.clientY;
      hoverDirty = true;
      queueFrame();
    };
    const onLeave = () => {
      S.pxT = 0;
      S.pyT = 0;
      hoverKey = "";
      renderer.domElement.style.cursor = "";
      queueFrame();
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const quick = performance.now() - down.t < 600;
      down = null;
      if (moved > 8 || !quick) return;
      const hit = pick(e.clientX, e.clientY);
      if (hit) cbRef.current.onPick(hit);
    };
    const el = renderer.domElement;
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    const onLost = (e: Event) => {
      e.preventDefault();
      cbRef.current.onError();
    };
    el.addEventListener("webglcontextlost", onLost);

    // ---------- Render loop ----------
    let visible = false;
    let raf = 0;
    let last = 0;
    let ema = 16;
    let slowFor = 0;
    let clock = 0;
    let frameNo = 0;
    let bubbleW = 280;
    let bubbleH = 90;
    let bubbleA = 0;
    let liftPx = 0;
    let inspectW = 0;
    const inspectCam = new THREE.Vector3();
    const inspectLook = new THREE.Vector3();
    const inspectGoalCam = new THREE.Vector3();
    const inspectGoalLook = new THREE.Vector3();
    const inspectNormal = new THREE.Vector3();
    const inspectQuat = new THREE.Quaternion();
    const inspectRight = new THREE.Vector3();
    const inspectUp = new THREE.Vector3(0, 1, 0);
    const head = new THREE.Vector3();
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const lightGoal = new THREE.Vector3();

    function queueFrame() {
      if (!raf && visible && !document.hidden && !disposed) raf = requestAnimationFrame(frame);
    }
    wakeRef.current = queueFrame;

    const getInspectMesh = (item: PickEvent | null): { mesh: THREE.Mesh; h: number } | null => {
      if (!item) return null;
      if (item.kind === "poster") {
        const rm = rooms.find((r) => r.poster?.index === item.index);
        return rm?.poster ? { mesh: rm.poster.mesh, h: 2.35 } : null;
      }
      if (item.kind === "photo") {
        const rm = rooms[item.room];
        const slot = rm?.photos.find((p) => p.index === item.index);
        return slot ? { mesh: slot.mesh, h: slot.h } : null;
      }
      return null;
    };

    function frame(now: number) {
      raf = 0;
      if (!visible || document.hidden || disposed) return;
      const elapsed = last ? now - last : 16;
      const wrap = wrapRef.current;
      if (!wrap) return;

      // Where the scroll is, in screen heights. It is followed with a speed limit, so the tour can never jump.
      const yRaw = clamp(-wrap.getBoundingClientRect().top / (layout.h || 1), 0, TOTAL_LEN);
      if (!S.yReady) {
        S.y = yRaw;
        S.yReady = true;
      }
      const settled = Math.abs(yRaw - S.y) < 0.0005;

      const activeInspect = inspectedRef.current;
      const hasInspect = activeInspect !== null && activeInspect.kind !== "terminal";
      // A settled view only needs ~30fps for the idle animation
      if (settled && !S.g.walkW && !yesA?.isRunning() && !hasInspect && inspectW < 0.005 && last && elapsed < 30 && !hoverDirty) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, elapsed / 1000);
      last = now;
      clock += dt;
      frameNo++;

      const wanted = (yRaw - S.y) * (1 - Math.exp(-dt * 6));
      const cap = MAX_SPEED * dt;
      S.y += clamp(wanted, -cap, cap);
      if (Math.abs(yRaw - S.y) < 0.0005) S.y = yRaw;

      const { i, f } = locate(beats, S.y);
      const beat = beats[i];
      const g = S.g;
      if (i !== S.beat) {
        S.beat = i;
        cbRef.current.onBeat(i);
        ensureNear(Math.max(0, beat.meta.room));
        if (beat.meta.kind === "stop" && yesA) {
          yesA.reset();
          yesA.setEffectiveWeight(0.82);
          yesA.play();
          g.nodW = 1;
        }
      }
      let busy = !settled;

      // ----- derive the whole scene from (beat, progress) -----
      let omegaGoal = g.omega;
      let armGoal = 0;
      let walkGoal = 0;
      let showBubble = 0;
      if (beat.meta.kind === "intro") {
        applyIntro(f * T.doorEnd);
        omegaGoal = g.omega;
        g.thumbsW = damp(g.thumbsW, 0, 6, dt);
        showBubble = seg(f, 0.28, 0.45);
      } else {
        S.curtainK = 1;
        S.doorK = 1;
        S.bellPress = 0;
        S.holdingRope = false;
        g.hopY = 0;
        g.armT = damp(g.armT, 0.32 + 0.01 * Math.sin(clock * 2.0), 8, dt);
        if (beat.meta.kind === "stop") {
          const s = beat.stop!;
          const pin = Math.sin(Math.PI * f) * 0.08;
          S.cam.copy(s.pose.cam).lerp(tmpA.copy(s.pose.look).setY(s.pose.cam.y), pin);
          S.look.copy(s.pose.look);
          g.x = s.x;
          g.z = s.z;
          g.mirror = s.mirror;
          omegaGoal = s.omega;
          armGoal = s.point ? 1 : 0;
          g.greetW = damp(g.greetW, beat.meta.id === "reveal" ? Math.sin(Math.PI * seg(f, 0.08, 0.65)) * 0.65 : 0, 6, dt);
          const wantThumbs = beat.meta.id === "closing" || (beat.meta.id === "photos" && f > 0.72);
          g.thumbsW = damp(g.thumbsW, wantThumbs ? 0.85 : 0, 5, dt);
          if (beat.meta.id === "photos" && f > 0.72) armGoal = 0;
          showBubble = 1;
        } else {
          const ug = ease(clamp01(f / 0.94));
          const uc = ease(clamp01((f - 0.05) / 0.95));
          beat.guide!.getPointAt(ug, tmpA);
          g.x = tmpA.x;
          g.z = tmpA.z;
          beat.guide!.getTangentAt(ug, tmpB);
          omegaGoal = Math.atan2(tmpB.x, tmpB.z);
          g.mirror = beat.to!.mirror;
          beat.cam!.getPointAt(uc, S.cam);
          beat.look!.getPointAt(uc, S.look);
          walkGoal = f > 0.015 && f < 0.985 ? 1 : 0;
          g.greetW = damp(g.greetW, 0, 8, dt);
          g.thumbsW = damp(g.thumbsW, 0, 8, dt);
          showBubble = beat.meta.say ? 1 : 0;
        }
        g.omega = dampAngle(g.omega, omegaGoal, 7.5, dt);
        g.walkW = damp(g.walkW, walkGoal, 7.5, dt);
        g.armW = damp(g.armW, armGoal, 5.5, dt);
      }
      g.danceW = damp(g.danceW, beat.meta.id === "closing" ? 0.35 : 0, 3.5, dt);
      g.nodW = damp(g.nodW, yesA?.isRunning() ? 0.8 : 0, 5, dt);
      if (hasInspect) showBubble = 0;
      if (Math.abs(g.walkW - walkGoal) > 0.01 || Math.abs(g.armW - armGoal) > 0.01) busy = true;

      // Compute straight-on zoomed inspection pose beside curatorial dossier panel
      const inspectTarget = getInspectMesh(activeInspect);
      if (inspectTarget) {
        inspectTarget.mesh.getWorldPosition(inspectGoalLook);
        inspectTarget.mesh.getWorldQuaternion(inspectQuat);
        inspectNormal.set(0, 0, 1).applyQuaternion(inspectQuat).normalize();
        const halfTan = Math.tan((camera.fov * Math.PI) / 360);
        const dist = layout.portrait
          ? Math.max(inspectTarget.h * 1.5, (inspectTarget.h * 1.55) / (2 * halfTan))
          : Math.max(inspectTarget.h * 1.15, (inspectTarget.h * 0.92) / (2 * halfTan));
        inspectGoalCam.copy(inspectGoalLook).addScaledVector(inspectNormal, dist);
        inspectRight.crossVectors(inspectUp, inspectNormal).normalize();
        if (layout.portrait) {
          inspectGoalLook.y -= dist * 0.21;
        } else {
          inspectGoalLook.addScaledVector(inspectRight, dist * halfTan * camera.aspect * 0.34);
          inspectGoalCam.addScaledVector(inspectRight, dist * halfTan * camera.aspect * 0.14);
        }
        if (inspectW < 0.02) {
          inspectCam.copy(S.cam);
          inspectLook.copy(S.look);
        }
        inspectCam.lerp(inspectGoalCam, 1 - Math.exp(-8 * dt));
        inspectLook.lerp(inspectGoalLook, 1 - Math.exp(-8 * dt));
      }
      const nextInspectW = damp(inspectW, inspectTarget ? 1 : 0, 7.5, dt);
      if (Math.abs(nextInspectW - inspectW) > 0.001 || (inspectTarget && inspectCam.distanceTo(inspectGoalCam) > 0.004)) busy = true;
      inspectW = nextInspectW;

      if (canHover) {
        S.px = damp(S.px, S.pxT, 5, dt);
        S.py = damp(S.py, S.pyT, 5, dt);
      }
      camera.position.copy(S.cam).lerp(inspectCam, inspectW);
      tmpA.copy(S.look).lerp(inspectLook, inspectW);
      camera.lookAt(tmpA);
      if (canHover) {
        const povScale = 1 - 0.55 * inspectW;
        camera.rotateY(-S.px * 0.08 * povScale);
        camera.rotateX(S.py * 0.05 * povScale);
        camera.translateX(S.px * 0.24 * povScale);
        camera.translateY(S.py * 0.12 * povScale);
      }
      camera.updateMatrixWorld();

      if (Math.abs(S.curtainK - curtainShown) > 0.0005) {
        curtainShown = S.curtainK;
        curtain.update(curtainShown);
      }
      const theta = S.doorK * 1.75;
      doorWall.left.rotation.y = theta;
      doorWall.right.rotation.y = -theta;
      doorWall.fanMat.opacity = 0.55 + 0.45 * S.doorK;
      bell.button.position.y = 0.6 - 0.05 * S.bellPress;
      if (S.ringT < 1) {
        S.ringT = Math.min(1, S.ringT + dt / 0.9);
        bell.ring.scale.setScalar(1 + S.ringT * 1.8);
        bell.ringMat.opacity = 0.9 * (1 - S.ringT);
      }
      rope.visible = tassel.visible = pulley.visible = S.doorK < 0.15;

      // guide: position, gentle hover float, facing, smooth animation weights
      guideRoot.position.set(g.x, g.hopY, g.z);
      guideMirror.scale.x = g.mirror;
      guideYaw.position.y = Math.sin(clock * 2.1) * 0.024;
      guideYaw.rotation.y = Math.atan2(g.mirror * Math.sin(g.omega), Math.cos(g.omega));
      guideYaw.rotation.z = Math.sin(clock * 1.7) * 0.026 * (1 - g.walkW);
      if (mixer && idleA && walkA && walkArmA && poseA) {
        const bodyCalm = Math.max(0, 1 - g.walkW - g.greetW - g.thumbsW - g.danceW);
        idleA.setEffectiveWeight(bodyCalm);
        walkA.setEffectiveWeight(g.walkW);
        walkA.timeScale = 1.1;
        walkArmA.timeScale = 1.1;
        walkArmA.setEffectiveWeight(g.walkW * (1 - g.armW));
        poseA.setEffectiveWeight(g.armW * (1 - g.greetW) * (1 - g.thumbsW));
        poseA.time = g.armT;
        greetA?.setEffectiveWeight(g.greetW * (1 - g.walkW));
        thumbsA?.setEffectiveWeight(g.thumbsW * (1 - g.walkW));
        danceA?.setEffectiveWeight(g.danceW * (1 - g.walkW));
        yesA?.setEffectiveWeight(g.nodW * (1 - g.walkW));
        mixer.update(dt);
      }
      if (S.holdingRope && hand) {
        guideRoot.updateMatrixWorld(true);
        hand.getWorldPosition(ropeEnd);
        setRope();
      } else if (ropeEnd.distanceTo(ROPE_REST) > 0.004) {
        ropeEnd.lerp(ROPE_REST, 1 - Math.exp(-8 * dt));
        setRope();
        busy = true;
      }

      // keep current room + adjacent rooms consistently mounted without distance-threshold blinking
      const activeRoom = Math.max(0, beat.meta.room);
      for (const r of rooms) {
        r.group.visible = Math.abs(r.index - activeRoom) <= 2;
      }

      // poster glow, fade-ins
      for (const r of rooms) {
        if (!r.group.visible) continue;
        if (r.poster) {
          const goal = beat.meta.id === "poster" && beat.meta.room === r.index ? 0.85 : hoverKey === `poster:${r.poster.index}` ? 0.5 : 0.12;
          const glow = damp(r.poster.glowMat.opacity, goal, 6, dt);
          if (Math.abs(glow - r.poster.glowMat.opacity) > 0.001) busy = true;
          r.poster.glowMat.opacity = glow;
        }
        for (const fd of r.fade) {
          if (fd.ready && fd.k < 1) {
            fd.k = Math.min(1, fd.k + dt / 0.6);
            fd.mat.color.setScalar(fd.k);
            busy = true;
          }
        }
      }

      // the room light follows the guide from room to room
      let near = 0;
      let nd = Infinity;
      for (const r of rooms) {
        const d = Math.hypot(centers[r.index].x - g.x, centers[r.index].z - g.z);
        if (d < nd) {
          nd = d;
          near = r.index;
        }
      }
      lightGoal.set(centers[near].x, 4.3, centers[near].z);
      roomLight.position.set(damp(roomLight.position.x, lightGoal.x, 3, dt), 4.3, damp(roomLight.position.z, lightGoal.z, 3, dt));
      roomLight.intensity = 62 * S.doorK;
      foyerLight.intensity = 48 * (1 - 0.65 * S.doorK);
      const nearRoom = rooms[near];
      if (nearRoom?.poster) {
        const [exX, exZ] = toWorld(PLACEMENTS[near], nearRoom.spec.posterSide * (ROOM.half - 1.6), -ROOM.L / 2);
        exhibitLight.position.set(damp(exhibitLight.position.x, exX, 4, dt), 3.6, damp(exhibitLight.position.z, exZ, 4, dt));
        exhibitLight.intensity = 26 * S.doorK;
      } else {
        exhibitLight.intensity = 0;
      }
      terminal.led.visible = Math.floor(clock * 1.6) % 2 === 0;

      if (hoverDirty) {
        hoverDirty = false;
        const hit = pick(hoverX, hoverY);
        hoverKey = pickKey(hit);
        el.style.cursor = hit ? "pointer" : "";
      }

      // on phones, while the bubble is docked at the bottom, nudge the framing up so it rests on the floor, not over the wall photos
      const inRoom = beat.meta.room >= 0 && beat.meta.id !== "enter";
      const docked = showBubble > 0.01 && inRoom;
      liftPx = damp(liftPx, docked && layout.portrait ? Math.min(0.6 * (bubbleH + 21), layout.h * 0.2) : 0, 6, dt);
      if (liftPx > 0.5) camera.setViewOffset(layout.w, layout.h, 0, liftPx, layout.w, layout.h);
      else if (camera.view?.enabled) camera.clearViewOffset();

      renderer.render(scene, camera);

      // the speech bubble: above head in the foyer, docked along the lower floor band inside rooms so wall photos stay clear
      const bubble = bubbleRef.current;
      if (bubble) {
        if (frameNo % 20 === 0 && bubble.offsetWidth) {
          bubbleW = bubble.offsetWidth;
          bubbleH = bubble.offsetHeight;
        }
        if (showBubble > 0.01) {
          bubble.dataset.dock = inRoom ? "bottom" : "head";
          head.set(g.x, GUIDE_HEIGHT + 0.3, g.z).project(camera);
          const px = (head.x * 0.5 + 0.5) * layout.w;
          const py = (-head.y * 0.5 + 0.5) * layout.h;
          const m = 10;
          const cx = clamp(px, bubbleW / 2 + m, layout.w - bubbleW / 2 - m);
          const cy = inRoom ? layout.h - 14 : clamp(py - 12, bubbleH + m + 46, layout.h - 24);
          bubble.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          bubble.style.setProperty("--tail", `${clamp(px - cx, -bubbleW / 2 + 28, bubbleW / 2 - 28).toFixed(1)}px`);
          bubble.style.opacity = showBubble.toFixed(3);
          bubbleA = showBubble;
        } else if (bubbleA > 0) {
          bubble.style.opacity = "0";
          bubbleA = 0;
        }
      }
      const prog = progressRef.current;
      if (prog) prog.style.transform = `scaleY(${(S.y / TOTAL_LEN).toFixed(4)})`;

      if (busy) {
        ema = ema * 0.92 + elapsed * 0.08;
        slowFor = ema > 26 ? slowFor + dt : 0;
        if (slowFor > 1.2 && pixelRatio > 1) {
          pixelRatio = Math.max(1, pixelRatio - 0.25);
          renderer.setPixelRatio(pixelRatio);
          renderer.setSize(layout.w, layout.h, false);
          slowFor = 0;
        }
      }

      raf = requestAnimationFrame(frame);
    }

    // ---------- Observers ----------
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        last = 0;
        if (visible) queueFrame();
      },
      { threshold: [0, 0.2] }
    );
    io.observe(host);
    const ro = new ResizeObserver(() => {
      resize();
      queueFrame();
    });
    ro.observe(host);
    const onScroll = () => queueFrame();
    addEventListener("scroll", onScroll, { passive: true });
    const onVis = () => {
      last = 0;
      queueFrame();
    };
    document.addEventListener("visibilitychange", onVis);

    resize();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("webglcontextlost", onLost);
      mixer?.stopAllAction();
      if (mixer) mixer.uncacheRoot(mixer.getRoot());
      disposeTree(scene);
      envRT.dispose();
      shadowTex.dispose();
      glowMap.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
    };
    // The scene is built once; props flow in through refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={hostRef} className="absolute inset-0" />;
}
