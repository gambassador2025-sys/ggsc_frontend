import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  GALLERY_EXHIBITS,
  GALLERY_STOPS,
  type GalleryExhibit,
} from "./galleryExhibits";

interface GalleryWorldCanvasProps {
  progressRef: React.MutableRefObject<number>;
  onStateUpdate: (info: {
    stopIndex: number;
    activeExhibit: GalleryExhibit | null;
    botLoaded: boolean;
  }) => void;
  onSelectExhibit: (exhibit: GalleryExhibit) => void;
  onWebGLError: () => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#EFE9DD";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle warm marble veining
  ctx.strokeStyle = "rgba(252, 249, 243, 0.7)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 92 + 20);
    ctx.bezierCurveTo(170, i * 92 - 15, 340, i * 92 + 35, 512, i * 92 + 10);
    ctx.stroke();
  }

  // Tile grout grid
  ctx.strokeStyle = "rgba(180, 168, 146, 0.42)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Subtle geometric navy + gold tech corner ticks on tiles
  ctx.strokeStyle = "rgba(212, 175, 55, 0.25)";
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 512; x += 128) {
    for (let y = 0; y < 512; y += 128) {
      ctx.strokeRect(x + 12, y + 12, 104, 104);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 20);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#F8F5EE");
  grad.addColorStop(0.75, "#F2ECE0");
  grad.addColorStop(1, "#E7DFCF");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle architectural plaster panel lines
  ctx.strokeStyle = "rgba(205, 195, 176, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 20, 224, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftBlobTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, "rgba(10, 22, 35, 0.38)");
  g.addColorStop(0.55, "rgba(10, 22, 35, 0.14)");
  g.addColorStop(1, "rgba(10, 22, 35, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function createSpotlightGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 54, 6, 64, 64, 62);
  g.addColorStop(0, "rgba(255, 240, 196, 0.52)");
  g.addColorStop(0.45, "rgba(212, 175, 55, 0.2)");
  g.addColorStop(1, "rgba(212, 175, 55, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export default function GalleryWorldCanvas({
  progressRef,
  onStateUpdate,
  onSelectExhibit,
  onWebGLError,
}: GalleryWorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateCbRef = useRef(onStateUpdate);
  const selectCbRef = useRef(onSelectExhibit);
  const errCbRef = useRef(onWebGLError);

  useEffect(() => {
    stateCbRef.current = onStateUpdate;
    selectCbRef.current = onSelectExhibit;
    errCbRef.current = onWebGLError;
  }, [onStateUpdate, onSelectExhibit, onWebGLError]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const dpr = window.devicePixelRatio || 1;
      renderer = new THREE.WebGLRenderer({
        antialias: dpr <= 1.5,
        powerPreference: "high-performance",
        alpha: false,
      });
      renderer.setPixelRatio(Math.min(dpr, 1.5));
    } catch {
      errCbRef.current();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#EFE9DD");
    scene.fog = new THREE.Fog("#EFE9DD", 16, 44);

    const isPortraitInit = width / Math.max(1, height) < 0.85;
    const camera = new THREE.PerspectiveCamera(
      isPortraitInit ? 54 : 43,
      width / Math.max(1, height),
      0.15,
      65
    );

    // Lightweight direct illumination (no heavy offscreen PMREM shader compilation on mobile)
    const hemiLight = new THREE.HemisphereLight(0xfdfaf3, 0x3b4963, 1.55);
    scene.add(hemiLight);

    const keyDir = new THREE.DirectionalLight(0xfff1d4, 1.35);
    keyDir.position.set(4, 10, 6);
    scene.add(keyDir);

    const techFill = new THREE.DirectionalLight(0x60a5fa, 0.55);
    techFill.position.set(-6, 5, -18);
    scene.add(techFill);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      errCbRef.current();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    // Track disposable textures/geometries/materials
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    const floorTex = track(createFloorTexture());
    const wallTex = track(createWallTexture());
    const blobTex = track(createSoftBlobTexture());
    const glowTex = track(createSpotlightGlowTexture());

    // Shared Palette Materials (GGSC Classical Warmth + Tech Navy + Antique Gold)
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.42,
        metalness: 0.08,
      })
    );
    const wallMat = track(
      new THREE.MeshStandardMaterial({
        map: wallTex,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    const ceilingMat = track(
      new THREE.MeshStandardMaterial({
        color: "#F6F3EB",
        roughness: 0.85,
        metalness: 0.02,
      })
    );
    const navyMat = track(
      new THREE.MeshStandardMaterial({
        color: "#12233E",
        roughness: 0.45,
        metalness: 0.18,
      })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: "#D4AF37",
        emissive: "#2B2005",
        emissiveIntensity: 0.28,
        roughness: 0.34,
        metalness: 0.52,
      })
    );
    const matBoardMat = track(
      new THREE.MeshStandardMaterial({
        color: "#FAF7F0",
        roughness: 0.82,
        metalness: 0.02,
      })
    );
    const inlayBlueMat = track(
      new THREE.MeshBasicMaterial({
        color: "#4285F4",
        transparent: true,
        opacity: 0.55,
      })
    );
    const inlayGoldMat = track(
      new THREE.MeshBasicMaterial({
        color: "#D4AF37",
        transparent: true,
        opacity: 0.72,
      })
    );

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const addBox = (
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      parent: THREE.Object3D = worldGroup
    ) => {
      const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };

    // ==================== FLOOR & TECH AISLE CIRCUIT INLAY ====================
    const mainFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 49)), floorMat);
    mainFloor.rotation.x = -Math.PI / 2;
    mainFloor.position.set(0, 0, -13);
    worldGroup.add(mainFloor);

    // Subtle central tech guide rail inlaid on the floor (z = +8 down to -32)
    addBox(0.06, 0.008, 40, inlayGoldMat, -0.75, 0.004, -12);
    addBox(0.06, 0.008, 40, inlayBlueMat, 0.75, 0.004, -12);

    // ==================== VESTIBULE COURTYARD (z = +10 to 0) ====================
    // Sleek low royal-navy side colonnade plinths + gold caps
    addBox(0.45, 0.85, 9.5, navyMat, -5.2, 0.425, 4.75);
    addBox(0.55, 0.1, 9.6, goldMat, -5.2, 0.9, 4.75);
    addBox(0.45, 0.85, 9.5, navyMat, 5.2, 0.425, 4.75);
    addBox(0.55, 0.1, 9.6, goldMat, 5.2, 0.9, 4.75);

    // ==================== THRESHOLD FACADE & HINGED DOUBLE DOORS (z = 0) ====================
    // Left wall segment [-5.6 to -2.1], Right wall segment [2.1 to 5.6], Header [y: 4.15 to 5.4]
    addBox(3.5, 5.4, 0.45, wallMat, -3.85, 2.7, 0);
    addBox(3.5, 5.4, 0.45, wallMat, 3.85, 2.7, 0);
    addBox(4.2, 1.25, 0.45, wallMat, 0, 4.775, 0);
    addBox(3.5, 1.15, 0.49, navyMat, -3.85, 0.575, 0);
    addBox(3.5, 1.15, 0.49, navyMat, 3.85, 0.575, 0);

    // Door surround pilasters + gold transom beam
    addBox(0.32, 4.25, 0.56, navyMat, -2.15, 2.125, 0);
    addBox(0.32, 4.25, 0.56, navyMat, 2.15, 2.125, 0);
    addBox(4.75, 0.24, 0.62, goldMat, 0, 4.22, 0);

    // Glowing Gemini 4-point diamond crest above main entrance door
    const crest = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.32, 0)), goldMat);
    crest.scale.set(0.75, 1.25, 0.35);
    crest.position.set(0, 4.76, 0.28);
    worldGroup.add(crest);

    // Left & Right Hinged Double Doors
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-2.0, 0, 0);
    worldGroup.add(leftDoorPivot);
    addBox(1.98, 4.08, 0.14, navyMat, 0.99, 2.04, 0, leftDoorPivot);
    addBox(1.56, 3.55, 0.18, goldMat, 0.99, 2.04, 0, leftDoorPivot);
    addBox(1.42, 3.4, 0.2, navyMat, 0.99, 2.04, 0, leftDoorPivot);
    addBox(0.08, 0.52, 0.28, goldMat, 1.75, 1.85, 0, leftDoorPivot);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(2.0, 0, 0);
    worldGroup.add(rightDoorPivot);
    addBox(1.98, 4.08, 0.14, navyMat, -0.99, 2.04, 0, rightDoorPivot);
    addBox(1.56, 3.55, 0.18, goldMat, -0.99, 2.04, 0, rightDoorPivot);
    addBox(1.42, 3.4, 0.2, navyMat, -0.99, 2.04, 0, rightDoorPivot);
    addBox(0.08, 0.52, 0.28, goldMat, -1.75, 1.85, 0, rightDoorPivot);

    // ==================== ROOM 1: STAGE & MENTORSHIP HALL (z = 0 to -18, width 11) ====================
    addBox(0.35, 5.4, 18, wallMat, -5.55, 2.7, -9);
    addBox(0.35, 5.4, 18, wallMat, 5.55, 2.7, -9);
    addBox(0.4, 1.15, 18, navyMat, -5.5, 0.575, -9);
    addBox(0.4, 1.15, 18, navyMat, 5.5, 0.575, -9);
    addBox(0.43, 0.08, 18, goldMat, -5.48, 1.18, -9);
    addBox(0.43, 0.08, 18, goldMat, 5.48, 1.18, -9);

    // Ceiling & Skylight Coffer Beams Room 1
    addBox(11.4, 0.25, 18, ceilingMat, 0, 5.4, -9);
    for (let z = -3; z >= -15; z -= 4) {
      addBox(11, 0.18, 0.28, navyMat, 0, 5.2, z);
      addBox(8.6, 0.04, 0.08, goldMat, 0, 5.09, z);
    }

    // ==================== INTERIOR ARCHWAY PARTITION (z = -18) ====================
    addBox(4.0, 5.4, 0.5, wallMat, -4.3, 2.7, -18);
    addBox(4.0, 5.4, 0.5, wallMat, 4.3, 2.7, -18);
    addBox(4.6, 1.25, 0.5, wallMat, 0, 4.775, -18);
    addBox(0.36, 4.25, 0.6, navyMat, -2.3, 2.125, -18);
    addBox(0.36, 4.25, 0.6, navyMat, 2.3, 2.125, -18);
    addBox(5.0, 0.22, 0.66, goldMat, 0, 4.22, -18);

    // ==================== ROOM 2: COMMUNITY & FINALE HALL (z = -18 to -36, width 12.6) ====================
    addBox(0.35, 5.4, 18.2, wallMat, -6.35, 2.7, -27);
    addBox(0.35, 5.4, 18.2, wallMat, 6.35, 2.7, -27);
    addBox(0.4, 1.15, 18.2, navyMat, -6.3, 0.575, -27);
    addBox(0.4, 1.15, 18.2, navyMat, 6.3, 0.575, -27);
    addBox(0.43, 0.08, 18.2, goldMat, -6.28, 1.18, -27);
    addBox(0.43, 0.08, 18.2, goldMat, 6.28, 1.18, -27);

    // Back Grand Finale Wall (z = -36)
    addBox(13, 5.4, 0.4, wallMat, 0, 2.7, -36);
    addBox(13, 1.15, 0.44, navyMat, 0, 0.575, -36);
    addBox(13, 0.08, 0.46, goldMat, 0, 1.18, -36);
    // Subtle dark navy monument backing behind the finale wall photo
    addBox(6.1, 4.65, 0.14, navyMat, 0, 2.75, -35.78);

    // Ceiling & Skylight Beams Room 2
    addBox(13, 0.25, 18.2, ceilingMat, 0, 5.4, -27);
    for (let z = -21; z >= -33; z -= 4) {
      addBox(12.6, 0.18, 0.28, navyMat, 0, 5.2, z);
      addBox(9.8, 0.04, 0.08, goldMat, 0, 5.09, z);
    }

    // ==================== FRAMED PHOTO EXHIBITS (14 CURATED PHOTOS) ====================
    const texLoader = new THREE.TextureLoader();
    const clickTargets: THREE.Mesh[] = [];
    const exhibitGlows: Map<string, THREE.MeshBasicMaterial> = new Map();
    const exhibitBeacons: Map<string, THREE.MeshBasicMaterial> = new Map();

    GALLERY_EXHIBITS.forEach((ex) => {
      const [fw, fh] = ex.frameSize;
      const frameGroup = new THREE.Group();
      frameGroup.position.set(ex.wallPos[0], ex.wallPos[1], ex.wallPos[2]);
      frameGroup.rotation.y = ex.rotY;
      worldGroup.add(frameGroup);

      // Outer brushed-gold border
      const outer = new THREE.Mesh(
        track(new THREE.BoxGeometry(fw + 0.22, fh + 0.22, 0.08)),
        goldMat
      );
      outer.position.z = 0.02;
      frameGroup.add(outer);

      // Inner cream museum mat
      const matMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(fw + 0.08, fh + 0.08, 0.05)),
        matBoardMat
      );
      matMesh.position.z = 0.045;
      frameGroup.add(matMesh);

      // Photo Surface
      const photoMat = track(
        new THREE.MeshBasicMaterial({
          color: "#E8E2D5",
        })
      );
      const photoMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(fw, fh)), photoMat);
      photoMesh.position.z = 0.078;
      photoMesh.userData.exhibit = ex;
      frameGroup.add(photoMesh);
      clickTargets.push(photoMesh);

      // Soft additive museum spotlight wash above frame (NO live shadows)
      const glowMat = track(
        new THREE.MeshBasicMaterial({
          map: glowTex,
          transparent: true,
          opacity: ex.isFinale ? 0.55 : 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const glowPlane = new THREE.Mesh(
        track(new THREE.PlaneGeometry(fw * 1.45, fh * 1.45)),
        glowMat
      );
      glowPlane.position.set(0, 0.15, 0.09);
      frameGroup.add(glowPlane);
      exhibitGlows.set(ex.id, glowMat);

      // Floor Waypoint Diamond Beacon in front of exhibit
      const beaconMat = track(
        new THREE.MeshBasicMaterial({
          color: ex.accentHex,
          transparent: true,
          opacity: 0.24,
        })
      );
      const beacon = new THREE.Mesh(track(new THREE.RingGeometry(0.14, 0.24, 4)), beaconMat);
      beacon.rotation.x = -Math.PI / 2;
      beacon.position.set(0, -ex.wallPos[1] + 0.02, 1.35);
      frameGroup.add(beacon);
      exhibitBeacons.set(ex.id, beaconMat);

      // Load photo asynchronously
      texLoader.load(ex.src, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        track(tex);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        photoMat.color.set("#ffffff");
        photoMat.map = tex;
        photoMat.needsUpdate = true;
      });
    });

    // ==================== SPLINE PATHS (BOT WALKWAY & CAMERA TRACK) ====================
    const botCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.2, 0, 4.4),    // 0.00 Threshold outside doors
        new THREE.Vector3(0.0, 0, 1.4),    // 0.08 Entering door
        new THREE.Vector3(0.0, 0, -1.6),   // 0.14 Inside Room 1
        new THREE.Vector3(-1.85, 0, -5.6), // 0.21 Stop 1: CydroPreneur Keynote/Podium
        new THREE.Vector3(1.85, 0, -7.8),  // 0.36 Stop 2: Compose & Whiteboard
        new THREE.Vector3(-1.4, 0, -13.4), // 0.50 Stop 3: Chamber & Felicitation
        new THREE.Vector3(0.0, 0, -17.8),  // 0.56 Passing Archway to Room 2
        new THREE.Vector3(-2.15, 0, -24.4),// 0.65 Stop 4: Packed Labs & Q&A
        new THREE.Vector3(2.15, 0, -25.4), // 0.80 Stop 5: Collaboration & Community
        new THREE.Vector3(-2.7, 0, -31.8), // 0.96 Stop 6: Grand Finale Wall
      ],
      false,
      "catmullrom",
      0.45
    );

    const camCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.3, 2.0, 9.6),  // Threshold overview
        new THREE.Vector3(0.0, 1.95, 5.4),  // Gliding toward open doors
        new THREE.Vector3(0.0, 1.95, 0.2),  // Passing through open door center
        new THREE.Vector3(1.5, 2.1, -3.8),  // Viewing Room 1 left keynote frames + bot
        new THREE.Vector3(-1.4, 2.1, -6.2), // Viewing Room 1 right mentor frames + bot
        new THREE.Vector3(1.3, 2.1, -11.4), // Viewing Chamber + Arch
        new THREE.Vector3(0.0, 2.0, -16.2), // Gliding through Room 2 Archway center
        new THREE.Vector3(1.6, 2.15, -22.2),// Viewing Room 2 left labs + bot
        new THREE.Vector3(-1.6, 2.15, -23.6),// Viewing Room 2 right community + bot
        new THREE.Vector3(0.0, 1.85, -25.6),// Balanced wide composition of Finale Wall + full Bot
      ],
      false,
      "catmullrom",
      0.45
    );

    // ==================== COMPANION BOT + 64x64 GROUND BLOB SHADOW ====================
    const botRoot = new THREE.Group();
    botRoot.position.copy(botCurve.getPointAt(0));
    worldGroup.add(botRoot);

    const shadowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.55, 1.55)),
      track(
        new THREE.MeshBasicMaterial({
          map: blobTex,
          transparent: true,
          depthWrite: false,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.015;
    botRoot.add(shadowPlane);

    let mixer: THREE.AnimationMixer | null = null;
    const actions: Record<string, THREE.AnimationAction> = {};
    let activeClipName = "";
    let upperArmRightBone: THREE.Object3D | null = null;
    let upperArmLeftBone: THREE.Object3D | null = null;
    let headBone: THREE.Object3D | null = null;
    let botLoadedFlag = false;
    let disposed = false;

    const fadeToClip = (name: string, duration = 0.35) => {
      if (!mixer || activeClipName === name || !actions[name]) return;
      const next = actions[name];
      const prev = actions[activeClipName];
      next.reset();
      next.enabled = true;
      next.setEffectiveTimeScale(1);
      next.setEffectiveWeight(1);
      next.play();
      if (prev) {
        prev.crossFadeTo(next, duration, true);
      }
      activeClipName = name;
    };

    const loader = new GLTFLoader();
    loader.load(
      "/models/ggsc-guide.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.scale.setScalar(0.46);

        // Customize materials cleanly to match GGSC Royal Navy, Antique Gold, & Gemini Glow
        model.traverse((obj) => {
          const cleanName = obj.name.replace(/\./g, "");
          if (cleanName === "UpperArmR" || cleanName === "ArmR") {
            if (!upperArmRightBone) upperArmRightBone = obj;
          }
          if (cleanName === "UpperArmL" || cleanName === "ArmL") {
            if (!upperArmLeftBone) upperArmLeftBone = obj;
          }
          if (cleanName === "Head" && !headBone) {
            headBone = obj;
          }

          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const std = m as THREE.MeshStandardMaterial;
            if (!std) return;
            if (std.name === "Main") {
              std.color.set("#193055");
              std.roughness = 0.35;
              std.metalness = 0.25;
            } else if (std.name === "Grey") {
              std.color.set("#D4AF37");
              std.roughness = 0.3;
              std.metalness = 0.65;
            } else if (std.name === "Black") {
              std.color.set("#0A1623");
              std.emissive.set("#3B82F6");
              std.emissiveIntensity = 0.38;
              std.roughness = 0.2;
            }
          });
        });

        botRoot.add(model);

        mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach((clip) => {
          actions[clip.name] = mixer!.clipAction(clip);
        });

        fadeToClip("Wave", 0.1);
        botLoadedFlag = true;
      },
      undefined,
      () => {
        // Fallback placeholder orb-character if model fails to load
        if (disposed) return;
        const orb = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.32, 0.8, 4, 12)), navyMat);
        orb.position.y = 0.9;
        botRoot.add(orb);
        botLoadedFlag = true;
      }
    );

    // ==================== RAYCASTER CLICK & HOVER ====================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      renderer.domElement.style.cursor = hits.length > 0 ? "pointer" : "";
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // ignore drag/scroll swipes

      updatePointer(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      if (hits.length > 0) {
        const exhibit = hits[0].object.userData.exhibit as GalleryExhibit | undefined;
        if (exhibit) selectCbRef.current(exhibit);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove, { passive: true });
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // ==================== ANIMATION LOOP WITH VISIBILITY PAUSING ====================
    let isVisible = true;
    let frameId = 0;
    let lastTime = performance.now();
    let smoothT = progressRef.current;
    let prevSmoothT = smoothT;
    let lastReportedStop = -1;
    let lastReportedExId = "";
    let lastReportedBot = false;
    let pointBlend = 0;

    const tmpTargetPos = new THREE.Vector3();
    const tmpBotTangent = new THREE.Vector3();
    const tmpLookTarget = new THREE.Vector3();
    const tmpExhibitVec = new THREE.Vector3();

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !document.hidden) {
          lastTime = performance.now();
          if (!frameId) frameId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisChange = () => {
      if (!document.hidden && isVisible) {
        lastTime = performance.now();
        if (!frameId) frameId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisChange);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      camera.fov = aspect < 0.85 ? 54 : 43;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });

    const animate = () => {
      if (disposed || !isVisible || document.hidden) {
        frameId = 0;
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smoothly damp camera & bot toward current page scroll progress
      const targetT = clamp(progressRef.current, 0, 1);
      smoothT = damp(smoothT, targetT, 5.5, dt);
      const speed = Math.abs(smoothT - prevSmoothT) / dt;
      prevSmoothT = smoothT;

      // Doors swing smoothly inward as visitor enters threshold
      const doorOpenRaw = clamp((smoothT - 0.04) / 0.12, 0, 1);
      const doorEased = 1 - Math.pow(1 - doorOpenRaw, 3);
      leftDoorPivot.rotation.y = -doorEased * 1.88;
      rightDoorPivot.rotation.y = doorEased * 1.88;

      // Find nearest curated stop & nearest exhibit along path
      let bestStopIdx = 0;
      let bestStopDist = Infinity;
      GALLERY_STOPS.forEach((st, idx) => {
        const d = Math.abs(smoothT - st.stopT);
        if (d < bestStopDist) {
          bestStopDist = d;
          bestStopIdx = idx;
        }
      });

      let nearestEx: GalleryExhibit | null = null;
      if (smoothT > 0.13) {
        let minExDist = Infinity;
        GALLERY_EXHIBITS.forEach((ex) => {
          const d = Math.abs(smoothT - ex.stopT);
          if (d < minExDist) {
            minExDist = d;
            nearestEx = ex;
          }
        });
      }

      const activeId = (nearestEx as GalleryExhibit | null)?.id ?? "";
      if (
        bestStopIdx !== lastReportedStop ||
        activeId !== lastReportedExId ||
        botLoadedFlag !== lastReportedBot
      ) {
        lastReportedStop = bestStopIdx;
        lastReportedExId = activeId;
        lastReportedBot = botLoadedFlag;
        stateCbRef.current({
          stopIndex: bestStopIdx,
          activeExhibit: nearestEx,
          botLoaded: botLoadedFlag,
        });
      }

      // Update Exhibit Spotlight Glows & Floor Waypoints smoothly
      GALLERY_EXHIBITS.forEach((ex) => {
        const isCurrent = ex.id === activeId;
        const glow = exhibitGlows.get(ex.id);
        const beacon = exhibitBeacons.get(ex.id);
        if (glow) {
          const goal = ex.isFinale ? (isCurrent ? 0.65 : 0.35) : isCurrent ? 0.45 : 0.12;
          glow.opacity = damp(glow.opacity, goal, 5, dt);
        }
        if (beacon) {
          const goal = isCurrent ? 0.85 : 0.22;
          beacon.opacity = damp(beacon.opacity, goal, 5, dt);
        }
      });

      // Move Companion Bot along smooth Catmull-Rom aisle
      botCurve.getPointAt(clamp(smoothT, 0, 1), tmpTargetPos);
      botRoot.position.copy(tmpTargetPos);

      const isWalking = speed > 0.032;
      let desiredYaw = 0;
      if (isWalking) {
        const forward = targetT >= smoothT ? 1 : -1;
        botCurve.getTangentAt(clamp(smoothT, 0.001, 0.999), tmpBotTangent);
        desiredYaw = Math.atan2(tmpBotTangent.x * forward, tmpBotTangent.z * forward);
        fadeToClip("Walking", 0.25);
        if (actions.Walking) {
          actions.Walking.setEffectiveTimeScale(clamp(speed * 14, 0.85, 1.55));
        }
      } else if (smoothT < 0.09) {
        // Waving warmly at Threshold Gate
        desiredYaw = 0.2;
        fadeToClip("Wave", 0.35);
      } else if (smoothT >= 0.91) {
        // Celebrating beside Grand GGSC Group Finale Wall facing visitor
        desiredYaw = 0.42;
        fadeToClip("ThumbsUp", 0.35);
      } else if (nearestEx) {
        // Angle toward the wall exhibit while keeping expressive face visible to camera
        const exObj = nearestEx as GalleryExhibit;
        desiredYaw = exObj.wallPos[0] < 0 ? -0.95 : 0.95;
        fadeToClip("Idle", 0.35);
      } else {
        fadeToClip("Idle", 0.35);
      }

      // Smoothly wrap angle delta for silky Y turn
      let diff = desiredYaw - botRoot.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      botRoot.rotation.y += diff * (1 - Math.exp(-6.5 * dt));

      // Gentle Gemini Crest slow idle hover
      crest.rotation.y = now * 0.0008;

      // Advance Skeleton Animations & gently layer pointing arm gesture after mixer update
      if (mixer) {
        mixer.update(dt);
        const shouldPoint = !isWalking && smoothT >= 0.14 && smoothT < 0.91 && Boolean(nearestEx);
        pointBlend = damp(pointBlend, shouldPoint ? 1 : 0, 5, dt);

        if (pointBlend > 0.01 && nearestEx) {
          const exObj = nearestEx as GalleryExhibit;
          const isLeftWall = exObj.wallPos[0] < 0;
          if (isLeftWall && upperArmLeftBone) {
            upperArmLeftBone.rotation.z += 0.95 * pointBlend;
            upperArmLeftBone.rotation.x -= 0.42 * pointBlend;
          } else if (!isLeftWall && upperArmRightBone) {
            upperArmRightBone.rotation.z -= 0.95 * pointBlend;
            upperArmRightBone.rotation.x -= 0.42 * pointBlend;
          }
          if (headBone) {
            headBone.rotation.y += (isLeftWall ? 0.28 : -0.28) * pointBlend;
          }
        }
      }

      // Responsive Camera Positioning (Desktop balanced / Mobile lower 58% framing)
      const isPortrait = camera.aspect < 0.85;
      camCurve.getPointAt(clamp(smoothT, 0, 1), camera.position);
      if (isPortrait) {
        camera.position.z += 1.0;
        camera.position.y += 0.2;
      }

      // Blend camera gaze cleanly between Bot & Active Framed Photo
      tmpLookTarget.set(botRoot.position.x * 0.6, isPortrait ? 2.05 : 1.55, botRoot.position.z - 0.8);
      if (nearestEx) {
        const exObj = nearestEx as GalleryExhibit;
        tmpExhibitVec.set(
          exObj.wallPos[0],
          exObj.isFinale ? 2.1 : exObj.wallPos[1],
          exObj.wallPos[2]
        );
        const exWeight = exObj.isFinale ? 0.65 : 0.42;
        tmpLookTarget.lerp(tmpExhibitVec, exWeight);
      } else if (smoothT < 0.14) {
        tmpLookTarget.set(0, isPortrait ? 2.35 : 1.9, 0);
      }
      if (isPortrait) {
        tmpLookTarget.y += 0.38; // lifts gaze slightly so world sits below top glass card
      }
      camera.lookAt(tmpLookTarget);

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      if (mixer) mixer.stopAllAction();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return <div ref={mountRef} className="w-full h-full relative" />;
}
