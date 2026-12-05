import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ALL_MOMENTS, MUSEUM_EXHIBITS, HALL, type MuseumExhibit } from "./museumExhibits";
import {
  COLORS,
  POSTER_X,
  POSTER_Y,
  buildBell,
  buildCurtain,
  buildDoorWall,
  buildFoyerFloor,
  buildFrame,
  buildHall,
  buildTerminal,
  glowTexture,
} from "./museumProps";

export type MuseumPhase = "loading" | "curtain" | "intro" | "hall";

export interface MuseumControls {
  skipIntro: () => void;
  replayIntro: () => void;
}

interface MuseumCanvasProps {
  activeIndex: number;
  introSeen: boolean;
  onSelect: (index: number) => void;
  onPhase: (phase: MuseumPhase, caption: string) => void;
  onError: () => void;
  controlsRef: React.MutableRefObject<MuseumControls | null>;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => x * x * (3 - 2 * x);
const seg = (t: number, a: number, b: number) => ease(clamp01((t - a) / (b - a)));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const dampAngle = (cur: number, target: number, lambda: number, dt: number) => {
  const d = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
  return cur + d * (1 - Math.exp(-lambda * dt));
};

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
const CAPTIONS: Array<[number, string]> = [
  [0, "Welcome to the GGSC Museum"],
  [2.9, "Our guide pulls the curtain"],
  [5.5, "Then rings the bell"],
  [8.0, "The doors open"],
];

const GUIDE_HEIGHT = 1.55;
const FOYER_GUIDE_Z = 0.8;
const ROPE_ANCHOR = new THREE.Vector3(-0.1, 5.1, 0.7);
const ROPE_REST = new THREE.Vector3(-0.1, 0.95, 1.12);
const BELL_POS = new THREE.Vector3(-2.65, 0, 1.25);
const PRESENT_YAW = 0.15;
const ARCHIVE_INDEX = MUSEUM_EXHIBITS.length - 1;

const isRightArm = (name: string) => /(Shoulder|UpperArm|LowerArm|Middle\d|Thumb\d?|Index\d?|Ring\d)R\./.test(name);

function poseFor(ex: MuseumExhibit, portrait: boolean) {
  if (ex.kind === "archive") {
    return { cam: new THREE.Vector3(0, 1.6, ex.z + 3.0), look: new THREE.Vector3(0, 1.35, ex.z - 0.6) };
  }
  return {
    cam: new THREE.Vector3(-ex.side * (portrait ? 0.1 : 0.3), 1.65, ex.z + 5.2),
    look: new THREE.Vector3(ex.side * (portrait ? 1.3 : 0.95), POSTER_Y - 0.1, ex.z),
  };
}

// The guide stands in the walkway, faces the camera and points sideways at the poster
function spotFor(ex: MuseumExhibit) {
  if (ex.kind === "archive") return { x: 1.7, z: ex.z + 1.4, yaw: -0.68, mirror: 1 };
  return { x: -ex.side * 0.6, z: ex.z + 0.6, yaw: 0.15, mirror: ex.side };
}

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

export default function MuseumCanvas({
  activeIndex,
  introSeen,
  onSelect,
  onPhase,
  onError,
  controlsRef,
}: MuseumCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activeIndex);
  const cbRef = useRef({ onSelect, onPhase, onError });

  useEffect(() => {
    activeRef.current = activeIndex;
    cbRef.current = { onSelect, onPhase, onError };
  }, [activeIndex, onSelect, onPhase, onError]);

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
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;outline:none";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(COLORS.void);
    scene.fog = new THREE.Fog(COLORS.void, 14, 44);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.2, 60);

    // ---------- Lights (4 total) ----------
    scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x3a2a20, 1.5));
    const key = new THREE.DirectionalLight(0xffe2b0, 1.3);
    key.position.set(3, 8, 6);
    scene.add(key);
    const foyerLight = new THREE.PointLight(0xffd7a0, 55, 16, 2);
    foyerLight.position.set(0, 4.2, 4.5);
    scene.add(foyerLight);
    const spot = new THREE.PointLight(0xffddaa, 30, 11, 2);
    spot.position.set(0, 3.8, -3);
    scene.add(spot);

    // ---------- World ----------
    const world = new THREE.Group();
    scene.add(world);
    world.add(buildFoyerFloor());
    const doorWall = buildDoorWall();
    world.add(doorWall.group);
    const hall = buildHall();
    world.add(hall);
    const curtain = buildCurtain();
    curtain.group.position.z = 0.3;
    world.add(curtain.group);
    const bell = buildBell();
    bell.group.position.copy(BELL_POS);
    world.add(bell.group);

    const glowMap = glowTexture();
    const frames = MUSEUM_EXHIBITS.filter((e) => e.kind === "poster").map((ex) => {
      const f = buildFrame(ex, glowMap);
      world.add(f.group);
      return { ex, ...f, fade: 0, loaded: false, hover: 0, glow: 0.12 };
    });
    const photoCount = ALL_MOMENTS.length;
    const terminal = buildTerminal(photoCount, frames.length, ARCHIVE_INDEX);
    terminal.group.position.set(0, 0, HALL.endZ + 1.0);
    world.add(terminal.group);

    // Rope with tassel
    const ropeMat = new THREE.MeshLambertMaterial({ color: COLORS.gold, emissive: "#2b1f06" });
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
    const guideRoot = new THREE.Group();
    const guideMirror = new THREE.Group();
    const guideYaw = new THREE.Group();
    guideMirror.add(guideYaw);
    guideRoot.add(guideMirror);
    guideRoot.visible = false;
    world.add(guideRoot);

    let mixer: THREE.AnimationMixer | null = null;
    let idleA: THREE.AnimationAction | null = null;
    let walkA: THREE.AnimationAction | null = null;
    let walkArmA: THREE.AnimationAction | null = null;
    let poseA: THREE.AnimationAction | null = null;
    let hand: THREE.Object3D | null = null;
    let guideState: "loading" | "ready" | "failed" = "loading";

    // ---------- State ----------
    const S = {
      phase: "loading" as MuseumPhase,
      caption: "",
      introT: 0,
      curtainK: 0,
      doorK: 0,
      bellPress: 0,
      ringT: 1,
      active: -1,
      cam: new THREE.Vector3(0, 1.9, 7.4),
      look: new THREE.Vector3(0, 2.4, 0),
      camT: new THREE.Vector3(),
      lookT: new THREE.Vector3(),
      g: { x: 5.2, z: FOYER_GUIDE_Z, yaw: -Math.PI / 2, mirror: 1, walkW: 0, armW: 0, armT: 0, speed: 2.4, arrived: false, targetYaw: PRESENT_YAW },
      route: [] as Array<[number, number]>,
      holdingRope: false,
      px: 0,
      py: 0,
      pxT: 0,
      pyT: 0,
    };
    const emitPhase = (phase: MuseumPhase, caption = "") => {
      if (S.phase === phase && S.caption === caption) return;
      S.phase = phase;
      S.caption = caption;
      cbRef.current.onPhase(phase, caption);
    };

    const layout = { w: 1, h: 1, portrait: false };
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      layout.w = w;
      layout.h = h;
      layout.portrait = w / h < 0.85;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = layout.portrait ? 58 : 42;
      applyViewOffset(S.phase === "hall" ? 1 : 0);
    };
    let lastOffset = -1;
    const applyViewOffset = (blend: number) => {
      if (Math.abs(blend - lastOffset) < 0.002) return;
      lastOffset = blend;
      let ox = 0;
      let oy = 0;
      if (layout.w >= 768) ox = Math.min(200, (layout.w >= 1024 ? 384 : 330) / 2) * blend;
      else oy = layout.h * 0.17 * blend;
      camera.setViewOffset(layout.w, layout.h, ox, oy, layout.w, layout.h);
    };

    // ---------- Intro ----------
    const resetWorld = () => {
      S.introT = 0;
      S.curtainK = 0;
      S.doorK = 0;
      S.bellPress = 0;
      S.ringT = 1;
      S.holdingRope = false;
      S.route = [];
      Object.assign(S.g, { x: 5.2, z: FOYER_GUIDE_Z, yaw: -Math.PI / 2, mirror: 1, walkW: 0, armW: 0, armT: 0, arrived: false });
      ropeEnd.copy(ROPE_REST);
      setRope();
      S.cam.set(0, 1.9, 7.4);
      S.look.set(0, 2.4, 0);
      curtain.update(0);
      curtainShown = 0;
      lastOffset = -1;
    };

    const applyIntro = (t: number) => {
      const g = S.g;
      // Guide path
      if (t < T.walkEnd) {
        g.x = lerp(5.2, 0.67, seg(t, 0.2, T.walkEnd));
        g.walkW = t > 0.2 ? 1 : 0;
        g.yaw = -Math.PI / 2;
      } else if (t < T.releaseEnd - 0.2) {
        g.x = 0.67;
        g.walkW = 0;
        g.yaw = lerp(-Math.PI / 2, 0.25, seg(t, T.walkEnd, T.turnEnd));
      } else if (t < T.toBellEnd) {
        g.x = lerp(0.67, -2.0, seg(t, T.releaseEnd - 0.2, T.toBellEnd));
        g.walkW = 1;
        g.yaw = -Math.PI / 2;
      } else {
        g.x = -2.0;
        g.walkW = 0;
        g.yaw = lerp(-Math.PI / 2, 0.25, seg(t, T.toBellEnd, T.toBellEnd + 0.5));
      }
      g.z = FOYER_GUIDE_Z;

      // Arm: grab rope, pull, release, then press the bell
      if (t < T.releaseEnd) {
        g.armW = seg(t, T.walkEnd, T.walkEnd + 0.4) * (1 - seg(t, T.pullEnd, T.releaseEnd));
        g.armT = t < T.raiseEnd ? lerp(0, 0.3, seg(t, T.turnEnd - 0.2, T.raiseEnd)) : lerp(0.3, 0.13, seg(t, T.raiseEnd, T.pullEnd));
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

      S.curtainK = seg(t, T.raiseEnd + 0.3, T.pullEnd + 0.5);
      S.doorK = seg(t, T.doorStart, T.doorEnd);

      // Camera: slow push-in on the foyer
      S.cam.set(Math.sin(t * 0.3) * 0.06, 1.9, 7.4 - seg(t, 0, T.doorEnd) * 0.9);
      S.look.set(0, 2.4, 0);

      let caption = CAPTIONS[0][1];
      for (const [at, text] of CAPTIONS) if (t >= at) caption = text;
      emitPhase("intro", caption);
    };

    const routeTo = (ex: MuseumExhibit) => {
      const s = spotFor(ex);
      const g = S.g;
      const pts: Array<[number, number]> = [];
      if (g.z > 0.2) pts.push([0, 0.9], [0, -1.2]);
      pts.push([s.x, s.z]);
      S.route = pts;
      let total = 0;
      let px = g.x;
      let pz = g.z;
      for (const [x, z] of pts) {
        total += Math.hypot(x - px, z - pz);
        px = x;
        pz = z;
      }
      g.speed = Math.min(6.5, Math.max(2.3, total / 1.9));
      g.arrived = false;
      g.targetYaw = s.yaw;
    };

    const retarget = () => {
      const ex = MUSEUM_EXHIBITS[activeRef.current];
      S.active = ex.index;
      const p = poseFor(ex, layout.portrait);
      S.camT.copy(p.cam);
      S.lookT.copy(p.look);
      routeTo(ex);
    };

    const beginTour = (snap: boolean) => {
      emitPhase("hall");
      retarget();
      if (snap) {
        S.cam.copy(S.camT);
        S.look.copy(S.lookT);
        const s = spotFor(MUSEUM_EXHIBITS[S.active]);
        Object.assign(S.g, { x: s.x, z: s.z, yaw: s.yaw, mirror: s.mirror, arrived: true });
        S.route = [];
      }
    };

    const startIntro = () => {
      resetWorld();
      S.active = -1;
      emitPhase(guideState === "ready" ? "curtain" : "loading");
    };

    controlsRef.current = {
      skipIntro: () => {
        if (S.phase === "intro" || S.phase === "curtain") beginTour(false);
      },
      replayIntro: () => {
        startIntro();
        queueFrame();
      },
    };

    // ---------- Assets ----------
    let disposed = false;
    const loader = new GLTFLoader();

    loader.loadAsync("/models/ggsc-guide.glb").then(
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
        mixer = new THREE.AnimationMixer(model);
        idleA = mixer.clipAction(find("Idle"));
        walkA = mixer.clipAction(new THREE.AnimationClip("walkBody", walk.duration, walk.tracks.filter((t) => !isRightArm(t.name))));
        walkArmA = mixer.clipAction(new THREE.AnimationClip("walkArm", walk.duration, walk.tracks.filter((t) => isRightArm(t.name))));
        poseA = mixer.clipAction(new THREE.AnimationClip("pose", wave.duration, wave.tracks.filter((t) => isRightArm(t.name))));
        poseA.timeScale = 0;
        for (const a of [idleA, walkA, walkArmA, poseA]) {
          a.setEffectiveWeight(a === idleA ? 1 : 0);
          a.play();
        }
        guideRoot.visible = true;
        guideState = "ready";
        if (introSeen) beginTour(true);
        else if (S.phase === "loading") emitPhase("curtain");
        queueFrame();
      },
      () => {
        guideState = "failed";
        if (!disposed) {
          openWorld();
          beginTour(true);
          queueFrame();
        }
      }
    );

    // Lamps on the terminal table (lightweight copy of pavilion-lamp.glb)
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
        for (const x of [-0.78, 0.78]) {
          const lamp = x < 0 ? gltf.scene : gltf.scene.clone();
          lamp.scale.setScalar(1.5);
          lamp.position.set(x, 0.86, HALL.endZ + 1.0);
          world.add(lamp);
        }
        queueFrame();
      },
      () => undefined
    );

    // Posters: downscaled canvas textures, loaded one by one
    const maxDim = coarse ? 720 : 1024;
    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    (async () => {
      for (const f of frames) {
        if (disposed || !f.ex.event) return;
        try {
          const img = new Image();
          img.decoding = "async";
          img.src = f.ex.event.poster;
          await img.decode();
          const k = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement("canvas");
          c.width = Math.round(img.naturalWidth * k);
          c.height = Math.round(img.naturalHeight * k);
          c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
          if (disposed) return;
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          f.posterMat.map = tex;
          f.posterMat.color.setScalar(0);
          f.posterMat.needsUpdate = true;
          f.loaded = true;
          queueFrame();
        } catch {
          f.posterMat.color.set("#2a3550");
        }
        await new Promise((r) => setTimeout(r, 120));
      }
    })();

    function openWorld() {
      S.curtainK = 1;
      S.doorK = 1;
    }

    // ---------- Interaction ----------
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const targets: THREE.Object3D[] = [...frames.map((f) => f.poster), terminal.screen];
    const pick = (clientX: number, clientY: number) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(targets, false)[0];
      return hit ? (hit.object.userData.index as number) : -1;
    };

    let hoverIndex = -1;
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
      hoverIndex = -1;
      renderer.domElement.style.cursor = "";
      queueFrame();
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onUp = (e: PointerEvent) => {
      if (!down || S.phase !== "hall") return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const quick = performance.now() - down.t < 600;
      down = null;
      if (moved > 8 || !quick) return;
      const idx = pick(e.clientX, e.clientY);
      if (idx >= 0) cbRef.current.onSelect(idx);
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
    let gate = false;
    let raf = 0;
    let last = 0;
    let ema = 16;
    let slowFor = 0;
    let clock = 0;
    let curtainShown = 0;

    function queueFrame() {
      if (!raf && visible && !document.hidden && !disposed) raf = requestAnimationFrame(frame);
    }

    function frame(now: number) {
      raf = 0;
      if (!visible || document.hidden || disposed) return;
      const elapsed = last ? now - last : 16;
      let busy = false;

      // Settled hall view only needs ~30fps for the idle animation
      if (S.phase === "hall" && !S.g.walkW && last && elapsed < 30 && !hoverDirty) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, elapsed / 1000);
      last = now;
      clock += dt;
      const g = S.g;

      // Intro starts once the stage is mostly on screen and the guide has loaded
      if (S.phase === "curtain" && gate && guideState === "ready") {
        S.introT = 0;
        emitPhase("intro", CAPTIONS[0][1]);
      }
      if (S.phase === "intro") {
        S.introT += dt;
        applyIntro(S.introT);
        busy = true;
        if (S.introT >= T.tourStart) beginTour(false);
      }

      if (S.phase === "hall") {
        if (S.active !== activeRef.current) retarget();

        // Door, curtain and rope settle after a skipped intro
        S.curtainK = damp(S.curtainK, 1, 5, dt);
        S.doorK = damp(S.doorK, 1, 4, dt);
        S.bellPress = damp(S.bellPress, 0, 8, dt);

        // Camera glide with a touch of pointer parallax
        const camMoving = S.cam.distanceToSquared(S.camT) > 0.0004;
        S.cam.set(damp(S.cam.x, S.camT.x, 3, dt), damp(S.cam.y, S.camT.y, 3, dt), damp(S.cam.z, S.camT.z, 3, dt));
        S.look.set(damp(S.look.x, S.lookT.x, 3.4, dt), damp(S.look.y, S.lookT.y, 3.4, dt), damp(S.look.z, S.lookT.z, 3.4, dt));
        busy = busy || camMoving;

        // Guide follows the route, then turns and points at the exhibit
        if (S.route.length) {
          const [tx, tz] = S.route[0];
          const dx = tx - g.x;
          const dz = tz - g.z;
          const dist = Math.hypot(dx, dz);
          const step = g.speed * dt;
          if (dist <= step) {
            g.x = tx;
            g.z = tz;
            S.route.shift();
          } else {
            g.x += (dx / dist) * step;
            g.z += (dz / dist) * step;
            g.yaw = dampAngle(g.yaw, Math.atan2(g.mirror * dx, dz), 10, dt);
          }
          g.walkW = damp(g.walkW, 1, 12, dt);
          g.armW = damp(g.armW, 0, 10, dt);
          busy = true;
          if (!S.route.length) {
            const s = spotFor(MUSEUM_EXHIBITS[S.active]);
            // keep the world-space facing when the mirror flips
            const fx = Math.sin(g.yaw) * g.mirror;
            const fz = Math.cos(g.yaw);
            g.mirror = s.mirror;
            g.yaw = Math.atan2(fx * g.mirror, fz);
            g.arrived = true;
          }
        } else {
          g.walkW = damp(g.walkW, 0, 9, dt);
          g.yaw = dampAngle(g.yaw, g.targetYaw, 7, dt);
          g.armW = damp(g.armW, g.arrived ? 1 : 0, 6, dt);
          g.armT = damp(g.armT, 0.25 + 0.012 * Math.sin(clock * 2.4), 8, dt);
          if (g.walkW > 0.01 || Math.abs(g.armW - 1) > 0.01) busy = true;
        }
      }

      // Pointer parallax (desktop only)
      if (canHover) {
        S.px = damp(S.px, S.pxT, 4, dt);
        S.py = damp(S.py, S.pyT, 4, dt);
      }

      // Apply scene state
      applyViewOffset(S.phase === "hall" ? 1 : 0);
      camera.position.copy(S.cam);
      camera.lookAt(S.look);
      if (canHover && S.phase === "hall") {
        camera.translateX(S.px * 0.14);
        camera.translateY(S.py * 0.07);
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

      // Guide transform + animation weights
      guideRoot.position.set(g.x, 0, g.z);
      guideMirror.scale.x = g.mirror;
      guideYaw.rotation.y = g.yaw;
      if (mixer && idleA && walkA && walkArmA && poseA) {
        idleA.setEffectiveWeight(1 - g.walkW);
        walkA.setEffectiveWeight(g.walkW);
        walkA.timeScale = 0.9 + Math.min(1.3, g.speed / 3);
        walkArmA.timeScale = walkA.timeScale;
        walkArmA.setEffectiveWeight(g.walkW * (1 - g.armW));
        poseA.setEffectiveWeight(g.armW);
        poseA.time = g.armT;
        mixer.update(dt);
      }

      rope.visible = tassel.visible = S.doorK < 0.02;

      // Rope follows the guide's hand while it is being pulled
      if (S.holdingRope && hand) {
        guideRoot.updateMatrixWorld(true);
        hand.getWorldPosition(ropeEnd);
        setRope();
      }

      // Frame glow + poster fade-in + spot light
      const spotEx = S.active >= 0 ? MUSEUM_EXHIBITS[S.active] : null;
      for (const f of frames) {
        const target = f.ex.index === S.active ? 0.85 : f.ex.index === hoverIndex ? 0.5 : 0.12;
        const glow = damp(f.glow, target, 6, dt);
        if (Math.abs(glow - f.glow) > 0.001) busy = true;
        f.glow = glow;
        f.glowMat.opacity = glow;
        if (f.loaded && f.fade < 1) {
          f.fade = Math.min(1, f.fade + dt / 0.6);
          f.posterMat.color.setScalar(f.fade);
          busy = true;
        }
      }
      if (spotEx) {
        const tx = spotEx.kind === "archive" ? 0 : spotEx.side * (POSTER_X - 0.4);
        const tz = spotEx.kind === "archive" ? spotEx.z - 1 : spotEx.z + 1.2;
        spot.position.set(damp(spot.position.x, tx, 3, dt), 3.9, damp(spot.position.z, tz, 3, dt));
      }
      spot.intensity = 30 * S.doorK;
      foyerLight.intensity = 55 * (1 - 0.7 * S.doorK);
      terminal.led.visible = Math.floor(clock * 1.6) % 2 === 0;

      // Hover raycast (only when the pointer moved)
      if (hoverDirty) {
        hoverDirty = false;
        if (S.phase === "hall") {
          const idx = pick(hoverX, hoverY);
          hoverIndex = idx;
          el.style.cursor = idx >= 0 ? "pointer" : "";
        }
      }

      renderer.render(scene, camera);

      // Adaptive resolution: drop towards 1x if the device struggles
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
        gate = entry.intersectionRatio >= 0.45;
        last = 0;
        if (visible) queueFrame();
      },
      { threshold: [0, 0.2, 0.45, 0.7] }
    );
    io.observe(host);
    const ro = new ResizeObserver(() => {
      resize();
      queueFrame();
    });
    ro.observe(host);
    const onVis = () => {
      last = 0;
      queueFrame();
    };
    document.addEventListener("visibilitychange", onVis);

    resize();
    if (introSeen) openWorld();
    emitPhase("loading");

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("webglcontextlost", onLost);
      controlsRef.current = null;
      mixer?.stopAllAction();
      if (mixer) mixer.uncacheRoot(mixer.getRoot());
      disposeTree(scene);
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
