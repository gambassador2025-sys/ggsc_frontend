import * as THREE from "three";
import { HALL, type MuseumExhibit } from "./museumExhibits";

export const COLORS = {
  void: "#0a1222",
  gold: "#c9a24a",
  goldDeep: "#8a6a24",
  burgundy: "#6d1a2b",
  mahogany: "#3a1f17",
  wood: "#4a2f1f",
  navy: "#14243f",
  brass: "#d9b45a",
};

export const FOYER_Z = 9;

export const lambert = (color: string, extra: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial({ color, ...extra });

export const box = (
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  parent?: THREE.Object3D
) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  parent?.add(m);
  return m;
};

export function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat = false
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Scales UVs so one texture tile covers `tile` world units
export function tileUV(geo: THREE.BufferGeometry, tile: number | [number, number], size?: [number, number]) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const [sw, sh] = size ?? [1, 1];
  const [tu, tv] = Array.isArray(tile) ? tile : [tile, tile];
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * sw) / tu, (uv.getY(i) * sh) / tv);
  }
}

const wallpaperTex = () =>
  canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = COLORS.navy;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(201,162,74,0.16)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w, h / 2);
      ctx.lineTo(w / 2, h);
      ctx.lineTo(0, h / 2);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "rgba(201,162,74,0.20)";
      for (const [x, y] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fillRect(0, 0, w, h / 2);
    },
    true
  );


const panelTex = () =>
  canvasTexture(
    128,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#4a0d1b");
      g.addColorStop(0.35, "#b02339");
      g.addColorStop(0.65, "#c2303f");
      g.addColorStop(1, "#6b1424");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,190,150,0.10)";
      ctx.fillRect(6, 0, w - 12, h);
      ctx.fillStyle = "rgba(20,4,8,0.55)";
      ctx.fillRect(0, 0, 3, h);
      ctx.fillRect(w - 3, 0, 3, h);
    },
    true
  );

export const woodTex = () =>
  canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const tones = ["#4a2f1f", "#533423", "#452b1c", "#4f3121"];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tones[i];
        ctx.fillRect(0, (i * h) / 4, w, h / 4);
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(0, (i * h) / 4, w, 2);
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        for (let k = 0; k < 6; k++) ctx.fillRect((k * 53 + i * 17) % w, (i * h) / 4 + 6, 40, 1);
      }
    },
    true
  );

const carpetTex = () =>
  canvasTexture(128, 512, (ctx, w, h) => {
    ctx.fillStyle = "#1b2d52";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = "rgba(201,162,74,0.35)";
    for (let y = 40; y < h - 30; y += 64) {
      ctx.beginPath();
      ctx.moveTo(w / 2, y - 12);
      ctx.lineTo(w / 2 + 12, y);
      ctx.lineTo(w / 2, y + 12);
      ctx.lineTo(w / 2 - 12, y);
      ctx.closePath();
      ctx.fill();
    }
  });

export const glowTexture = () =>
  canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,226,160,0.9)");
    g.addColorStop(0.5, "rgba(255,200,110,0.28)");
    g.addColorStop(1, "rgba(255,200,110,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

// ---------- Foyer: stage floor, door wall with arched opening, double doors ----------
export function buildDoorWall() {
  const group = new THREE.Group();
  const paper = wallpaperTex();
  const wallMat = lambert("#ffffff", { map: paper });

  const shape = new THREE.Shape();
  shape.moveTo(-5.2, 0);
  shape.lineTo(5.2, 0);
  shape.lineTo(5.2, 5.8);
  shape.lineTo(-5.2, 5.8);
  shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-1.5, 0);
  hole.lineTo(1.5, 0);
  hole.lineTo(1.5, 3.3);
  hole.absarc(0, 3.3, 1.5, 0, Math.PI, false);
  hole.lineTo(-1.5, 0);
  shape.holes.push(hole);
  const wallGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false, curveSegments: 18 });
  tileUV(wallGeo, 1.4);
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.z = -0.4;
  group.add(wall);

  const gold = lambert(COLORS.gold, { emissive: "#2b1f06" });
  const wood = lambert(COLORS.mahogany);

  // Arch trim + pilasters + wainscot
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.07, 8, 28, Math.PI), gold);
  arch.position.set(0, 3.3, 0.02);
  group.add(arch);
  box(0.14, 3.3, 0.14, gold, -1.56, 1.65, 0.02, group);
  box(0.14, 3.3, 0.14, gold, 1.56, 1.65, 0.02, group);
  box(3.4, 1.05, 0.1, lambert("#2a1a12"), -3.45, 0.525, 0.04, group);
  box(3.4, 1.05, 0.1, lambert("#2a1a12"), 3.45, 0.525, 0.04, group);
  box(3.5, 0.06, 0.14, gold, -3.45, 1.07, 0.05, group);
  box(3.5, 0.06, 0.14, gold, 3.45, 1.07, 0.05, group);

  // Warm fanlight glass inside the arch
  const fanShape = new THREE.Shape();
  fanShape.absarc(0, 0, 1.46, 0, Math.PI, false);
  fanShape.closePath();
  const fanMat = new THREE.MeshBasicMaterial({ color: "#ffd48a", transparent: true, opacity: 0.55 });
  const fan = new THREE.Mesh(new THREE.ShapeGeometry(fanShape, 18), fanMat);
  fan.position.set(0, 3.3, -0.12);
  group.add(fan);
  for (let i = -3; i <= 3; i++) {
    const a = (i / 3) * (Math.PI / 2) + Math.PI / 2;
    const bar = box(0.03, 1.46, 0.03, gold, 0, 0, 0);
    bar.geometry.translate(0, 0.73, 0);
    bar.position.set(0, 3.3, -0.1);
    bar.rotation.z = a - Math.PI / 2;
    group.add(bar);
  }

  const leaf = (dir: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(dir * 1.5, 0.01, -0.06);
    const body = box(1.46, 3.28, 0.1, wood, -dir * 0.75, 1.64, 0, pivot);
    for (const [py, ph] of [[1.04, 1.06], [2.48, 1.16]] as const) {
      box(1.0, ph, 0.04, lambert("#4a2a1d"), -dir * 0.75, py, 0.055, pivot);
    }
    // Kickplate sits cleanly below the lower recessed panel with zero shared X/Y faces
    box(1.42, 0.24, 0.13, gold, -dir * 0.75, 0.14, 0, pivot);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), gold);
    knob.position.set(-dir * 1.3, 1.5, 0.12);
    pivot.add(knob);
    body.castShadow = false;
    return pivot;
  };
  const left = leaf(-1);
  const right = leaf(1);
  group.add(left, right);

  return { group, left, right, fanMat };
}

// ---------- Velvet curtain: two pleated panels that gather up and to the sides ----------
const CW = 4.7;
const CH = 5.4;
const CSEG_X = 56;
const CSEG_Y = 12;

export function buildCurtain() {
  const group = new THREE.Group();
  const panels: Array<{ geo: THREE.PlaneGeometry; d0: Float32Array; y0: Float32Array; side: number }> = [];

  for (const side of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(CW, CH, CSEG_X, CSEG_Y);
    const count = geo.attributes.position.count;
    const d0 = new Float32Array(count);
    const y0 = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const base = new THREE.Color(COLORS.burgundy);
    for (let i = 0; i < count; i++) {
      const px = geo.attributes.position.getX(i);
      const py = geo.attributes.position.getY(i);
      // d0: distance from the centre seam (0..CW); y0: height from the floor
      d0[i] = side === -1 ? CW / 2 - px : px + CW / 2;
      y0[i] = py + CH / 2;
      const pleat = 0.5 + 0.5 * Math.sin(d0[i] * 14);
      const shade = 0.44 + 0.56 * pleat;
      const vShade = 0.74 + 0.26 * (y0[i] / CH);
      colors[i * 3] = base.r * shade * vShade * 2.1;
      colors[i * 3 + 1] = base.g * shade * vShade * 2.1;
      colors[i * 3 + 2] = base.b * shade * vShade * 2.1;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    group.add(mesh);
    panels.push({ geo, d0, y0, side });
  }

  const update = (k: number) => {
    const gather = 0.86 * k;
    for (const { geo, d0, y0, side } of panels) {
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const d = d0[i] + (CW - d0[i]) * gather;
        const h = Math.max(0, 1 - y0[i] / CH);
        const lift = k * 3.1 * Math.pow(h, 1.4) * (1 - 0.55 * (d0[i] / CW));
        const pleat = Math.sin(d0[i] * 14) * (0.04 + 0.12 * k);
        pos.setXYZ(i, side * (0.02 + d), y0[i] + lift, pleat);
      }
      pos.needsUpdate = true;
    }
  };
  update(0);

  // Gilded pelmet positioned well clear in front of curtain folds at all open/closed states
  const gold = lambert(COLORS.gold, { emissive: "#2b1f06" });
  box(CW * 2 + 0.3, 0.7, 0.34, lambert("#4d1220"), 0, CH + 0.16, 0.28, group);
  box(CW * 2 + 0.4, 0.09, 0.4, gold, 0, CH - 0.2, 0.28, group);
  box(CW * 2 + 0.4, 0.09, 0.4, gold, 0, CH + 0.52, 0.28, group);
  const tassel = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 0.3, 6), gold, 28);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 28; i++) {
    m4.makeRotationX(Math.PI).setPosition(-CW + 0.25 + (i * (CW * 2 - 0.5)) / 27, CH - 0.4, 0.48);
    tassel.setMatrixAt(i, m4);
  }
  group.add(tassel);

  return { group, update };
}

// ---------- Hall: floor, carpet, walls, wainscot, ceiling beams, LED trim ----------
export function buildHall() {
  const group = new THREE.Group();
  const len = -HALL.endZ;
  const half = HALL.half;
  const wallH = 4.8;

  const wood = woodTex();
  const floorGeo = new THREE.PlaneGeometry(half * 2, len);
  tileUV(floorGeo, 1.6, [half * 2, len]);
  const floor = new THREE.Mesh(floorGeo, lambert("#ffffff", { map: wood }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -len / 2);
  group.add(floor);

  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, len - 1.2),
    lambert("#ffffff", { map: carpetTex() })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.012, -len / 2);
  group.add(runner);

  const wallMat = new THREE.MeshBasicMaterial({ map: panelTex() });
  const mkWall = (w: number, x: number, z: number, ry: number) => {
    const geo = new THREE.PlaneGeometry(w, wallH);
    tileUV(geo, [1.3, wallH], [w, wallH]);
    const m = new THREE.Mesh(geo, wallMat);
    m.position.set(x, wallH / 2, z);
    m.rotation.y = ry;
    group.add(m);
  };
  mkWall(len, -half, -len / 2, Math.PI / 2);
  mkWall(len, half, -len / 2, -Math.PI / 2);
  mkWall(half * 2, 0, -len, 0);

  const gold = lambert(COLORS.gold, { emissive: "#2b1f06" });
  const dark = lambert("#1c0f12");
  for (const s of [-1, 1]) {
    box(0.12, 0.9, len, dark, s * (half - 0.06), 0.45, -len / 2, group);
    box(0.16, 0.05, len, gold, s * (half - 0.08), 0.92, -len / 2, group);
    box(0.2, 0.2, len, dark, s * (half - 0.1), wallH - 0.1, -len / 2, group);
    box(0.24, 0.04, len, gold, s * (half - 0.11), wallH - 0.22, -len / 2, group);
    // cool LED strip along the skirting, a quiet tech accent
    box(0.03, 0.03, len, new THREE.MeshBasicMaterial({ color: "#7fb8ff" }), s * (half - 0.11), 0.05, -len / 2, group);
  }

  // Dark ceiling with brass track rails and spot fixtures
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, len), lambert("#070b14"));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, wallH, -len / 2);
  group.add(ceil);
  for (const s of [-1, 1]) box(0.05, 0.05, len, gold, s * 1.5, wallH - 0.03, -len / 2, group);
  const spotGeo = new THREE.CylinderGeometry(0.05, 0.09, 0.2, 8);
  const spotMat = lambert("#1a1a1a");
  const lensMat = new THREE.MeshBasicMaterial({ color: "#ffe2a8" });
  const lensGeo = new THREE.CircleGeometry(0.07, 10);
  for (let z = -1.5; z > HALL.endZ; z -= 2.2) {
    for (const s of [-1, 1]) {
      const fix = new THREE.Mesh(spotGeo, spotMat);
      fix.position.set(s * 1.5, wallH - 0.15, z);
      fix.rotation.x = 0.35;
      group.add(fix);
      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.position.set(s * 1.5, wallH - 0.26, z + 0.03);
      lens.rotation.x = Math.PI / 2 + 0.35;
      group.add(lens);
    }
  }

  return group;
}

export function buildFoyerFloor() {
  const geo = new THREE.PlaneGeometry(16, FOYER_Z);
  tileUV(geo, 1.6, [16, FOYER_Z]);
  const m = new THREE.Mesh(geo, lambert("#ffffff", { map: woodTex() }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0, FOYER_Z / 2);
  return m;
}

// ---------- Hanging poster on two gold wires, slightly angled to the walkway ----------
export const POSTER_X = 1.55;
export const POSTER_Y = 2.15;
export const POSTER_YAW = 0.3;

export function buildFrame(ex: MuseumExhibit, glowMap: THREE.Texture) {
  const group = new THREE.Group();
  const h = HALL.posterH;
  const w = h * ex.aspect;
  group.position.set(ex.side * POSTER_X, POSTER_Y, ex.z);
  group.rotation.y = -ex.side * POSTER_YAW;

  const glowMat = new THREE.MeshBasicMaterial({
    map: glowMap,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + 2.4, h + 2.2), glowMat);
  glow.position.z = -0.08;
  group.add(glow);

  const gold = lambert(COLORS.gold, { emissive: "#3a2a08" });
  box(w + 0.26, h + 0.26, 0.08, gold, 0, 0, 0, group);
  box(w + 0.12, h + 0.12, 0.1, lambert("#1c0f12"), 0, 0, 0.01, group);

  const posterMat = new THREE.MeshBasicMaterial({ color: "#1a2438", toneMapped: false });
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(w, h), posterMat);
  poster.position.z = 0.085;
  poster.userData.index = ex.index;
  group.add(poster);

  // two wires up to the ceiling track
  const wireLen = 4.8 - POSTER_Y - h / 2;
  const wireMat = new THREE.MeshBasicMaterial({ color: COLORS.gold });
  for (const sx of [-0.4, 0.4]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, wireLen, 4), wireMat);
    wire.position.set(sx * w, h / 2 + wireLen / 2, 0);
    group.add(wire);
  }

  return { group, poster, posterMat, glowMat };
}

// ---------- Brass calling bell on a pedestal ----------
export function buildBell() {
  const group = new THREE.Group();
  const brass = lambert(COLORS.brass, { emissive: "#3a2a08" });
  const dark = lambert("#2a1a12");
  const cyl = (rt: number, rb: number, hgt: number, mat: THREE.Material, y: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, hgt, 18), mat);
    m.position.y = y;
    group.add(m);
  };
  cyl(0.2, 0.26, 0.08, dark, 0.04);
  cyl(0.08, 0.11, 0.3, dark, 0.23);
  cyl(0.3, 0.2, 0.06, brass, 0.4);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass);
  dome.position.y = 0.43;
  group.add(dome);
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), brass);
  button.position.y = 0.6;
  group.add(button);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.23, 32),
    new THREE.MeshBasicMaterial({ color: "#ffe2a8", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.45;
  group.add(ring);

  return { group, button, dome, ring, ringMat: ring.material as THREE.MeshBasicMaterial };
}

// ---------- Retro CRT archive terminal on a console table ----------
export function buildTerminal(photoCount: number, eventCount: number, archiveIndex: number) {
  const group = new THREE.Group();
  const wood = lambert(COLORS.mahogany);
  const gold = lambert(COLORS.gold, { emissive: "#2b1f06" });
  const plastic = lambert("#d8d0bb");
  const shadow = lambert("#b9b19b");

  box(2.0, 0.08, 0.9, wood, 0, 0.82, 0, group);
  for (const sx of [-0.9, 0.9]) for (const sz of [-0.35, 0.35]) box(0.1, 0.8, 0.1, wood, sx, 0.4, sz, group);
  box(2.04, 0.04, 0.94, gold, 0, 0.78, 0, group);

  box(1.15, 0.95, 0.85, plastic, 0, 1.38, -0.05, group);
  box(0.8, 0.7, 0.5, shadow, 0, 1.36, -0.6, group);
  box(0.5, 0.1, 0.5, shadow, 0, 0.92, -0.05, group);

  const screenTex = canvasTexture(256, 192, (ctx, w, h) => {
    ctx.fillStyle = "#07101f";
    ctx.fillRect(0, 0, w, h);
    ctx.font = "bold 20px monospace";
    ctx.fillStyle = "#ffcf5a";
    ctx.fillText("GGSC://ARCHIVE", 16, 34);
    ctx.font = "16px monospace";
    ctx.fillStyle = "#e7c27a";
    ctx.fillText(`> ${eventCount} EXHIBITS`, 16, 72);
    ctx.fillText(`> ${photoCount} PHOTOS`, 16, 98);
    ctx.fillStyle = "#7fb8ff";
    ctx.fillText("> OPEN ARCHIVE_", 16, 140);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.66), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 1.42, 0.375);
  screen.userData.index = archiveIndex;
  group.add(screen);
  const bezel = box(0.98, 0.78, 0.04, lambert("#bdb5a0"), 0, 1.42, 0.36, group);
  bezel.userData.index = archiveIndex;

  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: "#6dff9a" }));
  led.position.set(0.42, 1.0, 0.42);
  group.add(led);
  box(0.9, 0.04, 0.3, shadow, 0, 0.86, 0.42, group);

  return { group, screen, led };
}
