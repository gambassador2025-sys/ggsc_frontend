import * as THREE from "three";
import { COLORS, box, canvasTexture, lambert, tileUV, woodTex } from "./museumProps";
import { HALL, type MuseumExhibit } from "./museumExhibits";
import { PLACEMENTS, ROOM, SPECS, type RoomSpec } from "./tourData";

const CSS_FONT = "FoglihtenNo07, Georgia, serif";

// ---------------------------------------------------------------------------
// Shared resources (one set for all rooms)
// ---------------------------------------------------------------------------
export interface Shared {
  panel: THREE.Texture;
  wood: THREE.Texture;
  rug: THREE.Texture;
  arch: (len: number, door: number) => THREE.ExtrudeGeometry;
  gold: THREE.MeshLambertMaterial;
  brass: THREE.MeshLambertMaterial;
  bulb: THREE.MeshBasicMaterial;
  lanternGeo: THREE.CylinderGeometry;
  bulbGeo: THREE.SphereGeometry;
  cordGeo: THREE.CylinderGeometry;
  glow: THREE.Texture;
  plates: Array<() => void>;
}

export function makeShared(glow: THREE.Texture): Shared {
  const panel = canvasTexture(
    128,
    256,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#eceae4");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(20,36,63,0.06)";
      ctx.fillRect(0, 0, 2, h);
      ctx.fillRect(w - 2, 0, 2, h);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(3, 0, 2, h);
      ctx.fillStyle = "rgba(20,36,63,0.035)";
      ctx.fillRect(14, 22, w - 28, h - 44);
    },
    true
  );

  const rug = canvasTexture(128, 512, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, w - 30, h - 30);
    ctx.fillStyle = "#9a9a9a";
    for (let y = 44; y < h - 30; y += 64) {
      ctx.beginPath();
      ctx.moveTo(w / 2, y - 12);
      ctx.lineTo(w / 2 + 12, y);
      ctx.lineTo(w / 2, y + 12);
      ctx.lineTo(w / 2 - 12, y);
      ctx.closePath();
      ctx.fill();
    }
  });

  // Walls with an arched doorway: width `len`, the door `door` metres off the wall's centre
  const cache = new Map<string, THREE.ExtrudeGeometry>();
  const arch = (len: number, door: number) => {
    const key = `${len}:${door}`;
    let geo = cache.get(key);
    if (!geo) {
      const shape = new THREE.Shape();
      shape.moveTo(-len / 2, 0);
      shape.lineTo(len / 2, 0);
      shape.lineTo(len / 2, ROOM.H);
      shape.lineTo(-len / 2, ROOM.H);
      shape.closePath();
      const hole = new THREE.Path();
      hole.moveTo(door - 1.5, 0);
      hole.lineTo(door + 1.5, 0);
      hole.lineTo(door + 1.5, 3.3);
      hole.absarc(door, 3.3, 1.5, 0, Math.PI, false);
      hole.lineTo(door - 1.5, 0);
      shape.holes.push(hole);
      geo = new THREE.ExtrudeGeometry(shape, { depth: ROOM.wall, bevelEnabled: false, curveSegments: 14 });
      tileUV(geo, 1.6);
      cache.set(key, geo);
    }
    return geo;
  };

  return {
    panel,
    wood: woodTex(),
    rug,
    arch,
    gold: lambert(COLORS.gold, { emissive: "#2b1f06" }),
    brass: lambert(COLORS.brass, { emissive: "#3a2a08" }),
    bulb: new THREE.MeshBasicMaterial({ color: "#ffe2a8" }),
    lanternGeo: new THREE.CylinderGeometry(0.22, 0.14, 0.28, 10),
    bulbGeo: new THREE.SphereGeometry(0.12, 8, 6),
    cordGeo: new THREE.CylinderGeometry(0.01, 0.01, 1, 4),
    glow,
    plates: [],
  };
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function makePlate(S: Shared, lines: Array<[string, number, string]>, w: number, h: number, px = 512) {
  const py = Math.round((px * h) / w);
  const c = document.createElement("canvas");
  c.width = px;
  c.height = py;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, px, py);
    ctx.fillStyle = "#14243f";
    ctx.fillRect(0, 0, px, py);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, px - 12, py - 12);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const gap = py / (lines.length + 1);
    lines.forEach(([text, size, color], i) => {
      ctx.font = `${size}px ${CSS_FONT}`;
      ctx.fillStyle = color;
      let t = text;
      while (ctx.measureText(t).width > px - 50 && t.length > 4) t = t.slice(0, -2);
      if (t !== text) t = t.trimEnd() + "…";
      ctx.fillText(t, px / 2, gap * (i + 1));
    });
    tex.needsUpdate = true;
  };
  draw();
  S.plates.push(draw);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  return mesh;
}

export interface PhotoSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  w: number;
  h: number;
  index: number;
}

export function buildPhotoFrame(S: Shared, w: number, h: number) {
  const group = new THREE.Group();
  box(w + 0.2, h + 0.2, 0.06, S.gold, 0, 0, 0, group);
  box(w + 0.1, h + 0.1, 0.06, lambert("#f4ead2"), 0, 0, 0.015, group);
  const mat = new THREE.MeshBasicMaterial({ color: "#1a2438", toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.z = 0.052;
  group.add(mesh);
  return { group, mesh, mat };
}

// Dominant hue of an image, weighted by how colourful each pixel is
export function dominantHue(src: CanvasImageSource): { h: number; s: number } | null {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 24;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return null;
    g.drawImage(src, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data;
    let x = 0;
    let y = 0;
    let w = 0;
    let sat = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255;
      const gg = d[i + 1] / 255;
      const b = d[i + 2] / 255;
      const max = Math.max(r, gg, b);
      const min = Math.min(r, gg, b);
      const l = (max + min) / 2;
      const dl = max - min;
      if (!dl) continue;
      const s = dl / (1 - Math.abs(2 * l - 1));
      let h = max === r ? ((gg - b) / dl) % 6 : max === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4;
      h *= 60;
      const wt = s * (1 - Math.abs(2 * l - 1));
      x += Math.cos((h * Math.PI) / 180) * wt;
      y += Math.sin((h * Math.PI) / 180) * wt;
      sat += s * wt;
      w += wt;
    }
    if (w < 0.8) return null;
    const h = (Math.atan2(y, x) * 180) / Math.PI;
    return { h: h < 0 ? h + 360 : h, s: (sat / w) * 100 };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// A wall: faces +z, its body sits behind the face. `door` is null for a solid wall.
// ---------------------------------------------------------------------------
function buildWall(S: Shared, wallMat: THREE.Material, wainMat: THREE.Material, len: number, door: number | null, plaque?: string, trimInset = 0) {
  const { H, wall } = ROOM;
  const g = new THREE.Group();
  if (door === null) {
    const geo = new THREE.PlaneGeometry(len, H);
    tileUV(geo, [1.6, H], [len, H]);
    const m = new THREE.Mesh(geo, wallMat);
    m.position.set(0, H / 2, 0);
    g.add(m);
  } else {
    const m = new THREE.Mesh(S.arch(len, door), wallMat);
    m.position.z = -wall;
    g.add(m);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.07, 8, 28, Math.PI), S.gold);
    arch.position.set(door, 3.3, 0.03);
    g.add(arch);
    box(0.14, 3.3, 0.14, S.gold, door - 1.56, 1.65, 0.03, g);
    box(0.14, 3.3, 0.14, S.gold, door + 1.56, 1.65, 0.03, g);
    if (plaque) {
      const p = makePlate(S, [["NEXT ROOM", 26, COLORS.gold], [plaque.toUpperCase(), 40, "#FCFBF9"]], 2.8, 0.62);
      p.position.set(door, 5.1, 0.03);
      g.add(p);
    }
  }
  // wainscot + rail stop cleanly short of perpendicular corner walls (`trimInset`) so corners never z-fight
  const edge = len / 2 - trimInset;
  const spans: Array<[number, number]> = door === null ? [[-edge, edge]] : [[-edge, door - 1.5], [door + 1.5, edge]];
  for (const [x0, x1] of spans) {
    if (x1 - x0 < 0.05) continue;
    box(x1 - x0, 1.05, 0.12, wainMat, (x0 + x1) / 2, 0.525, 0, g);
    box(x1 - x0, 0.05, 0.16, S.gold, (x0 + x1) / 2, 1.08, 0.02, g);
  }
  const crownLen = len - trimInset * 2;
  if (crownLen > 0.1) {
    box(crownLen, 0.22, 0.22, wainMat, 0, H - 0.11, 0.05, g);
    box(crownLen, 0.04, 0.26, S.gold, 0, H - 0.24, 0.06, g);
  }
  return g;
}

// ---------------------------------------------------------------------------
// A room, built in its own frame (entrance in the middle of the front wall at z = 0) and then placed in the house
// ---------------------------------------------------------------------------
export interface RoomBuild {
  index: number;
  spec: RoomSpec;
  group: THREE.Group;
  setHue: (h: number, s: number) => string;
  poster: null | { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; glowMat: THREE.MeshBasicMaterial; index: number };
  photos: PhotoSlot[];
  lampSpot: THREE.Vector3 | null;
  fade: Array<{ mat: THREE.MeshBasicMaterial; k: number; ready: boolean }>;
  /** where the terminal stands (last room only) */
  center: THREE.Vector3;
}

export function buildRoom(i: number, S: Shared, ex: MuseumExhibit | null, nextTitle: string, photoCount: number): RoomBuild {
  const spec = SPECS[i];
  const pl = PLACEMENTS[i];
  const last = !spec.exit;
  const { half, W, L, H, wall } = ROOM;
  const cz = -L / 2;
  const g = new THREE.Group();
  g.position.set(pl.x, 0, pl.z);
  g.rotation.y = pl.yaw;

  const wallMat = lambert("#efeae0", { map: S.panel });
  const wainMat = lambert("#14243f");
  const ceilMat = lambert("#0d182b");
  const floorMat = lambert("#d8c2a6", { map: S.wood });
  const rugMat = lambert("#1a2b4c", { map: S.rug });

  const fg = new THREE.PlaneGeometry(W, L);
  tileUV(fg, 1.6, [W, L]);
  const floor = new THREE.Mesh(fg, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, cz);
  g.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, L - 1.2), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.012, cz);
  g.add(rug);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, L), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, H, cz);
  g.add(ceil);

  // four walls (side walls inset their trims cleanly at corners so no coplanar overlap occurs; Room 0 omits duplicate front arch frame behind Foyer doors)
  if (i > 0) {
    const front = buildWall(S, wallMat, wainMat, W, 0, undefined, 0.22);
    front.position.set(0, 0, -wall);
    front.rotation.y = Math.PI;
    g.add(front);
  } else {
    const frontWall = new THREE.Mesh(S.arch(W, 0), wallMat);
    frontWall.rotation.y = Math.PI;
    g.add(frontWall);
  }
  const back = buildWall(S, wallMat, wainMat, W, null, undefined, 0.22);
  back.position.set(0, 0, -L + wall);
  g.add(back);
  for (const s of [-1, 1] as const) {
    const hasDoor = spec.exit?.side === s;
    const w = buildWall(S, wallMat, wainMat, L, hasDoor ? s * (spec.exit!.z + L / 2) : null, hasDoor ? nextTitle : undefined, 0.34);
    w.position.set(s * (half - wall), 0, cz);
    w.rotation.y = -s * (Math.PI / 2);
    g.add(w);
  }

  // big title on the back wall, facing the entrance
  const e = ex?.event;
  const banner = makePlate(
    S,
    e ? [[`ROOM ${String(i + 1).padStart(2, "0")} · ${e.code}`, 30, COLORS.gold], [e.title.toUpperCase(), 78, "#FCFBF9"], [e.date, 30, "#E6EDF7"]] : [["GGSC · UEM KOLKATA", 30, COLORS.gold], ["THE ARCHIVE", 78, "#FCFBF9"], ["Every photo in one place", 30, "#E6EDF7"]],
    6.2,
    1.5,
    1536
  );
  banner.position.set(0, 3.55, -L + wall + 0.03);
  g.add(banner);

  // two hanging lanterns
  for (const dz of [-2.6, 2.6]) {
    const cord = new THREE.Mesh(S.cordGeo, S.brass);
    cord.scale.y = 0.8;
    cord.position.set(0, H - 0.4, cz + dz);
    g.add(cord);
    const lamp = new THREE.Mesh(S.lanternGeo, S.brass);
    lamp.position.set(0, H - 1.0, cz + dz);
    g.add(lamp);
    const bulb = new THREE.Mesh(S.bulbGeo, S.bulb);
    bulb.position.set(0, H - 1.08, cz + dz);
    g.add(bulb);
  }

  // poster on the wall opposite the door
  let poster: RoomBuild["poster"] = null;
  let lampSpot: THREE.Vector3 | null = null;
  const fade: RoomBuild["fade"] = [];
  if (ex?.event && e) {
    const h = HALL.posterH;
    const w = h * ex.aspect;
    const ps = spec.posterSide;
    const pg = new THREE.Group();
    pg.position.set(ps * (half - wall - 0.07), ROOM.posterY, cz);
    pg.rotation.y = -ps * (Math.PI / 2);
    g.add(pg);

    const glowMat = new THREE.MeshBasicMaterial({ map: S.glow, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + 2.6, h + 2.4), glowMat);
    glow.position.z = 0.01;
    pg.add(glow);
    box(w + 0.26, h + 0.26, 0.08, S.gold, 0, 0, 0.03, pg);
    box(w + 0.12, h + 0.12, 0.08, lambert("#1c0f12"), 0, 0, 0.055, pg);
    const mat = new THREE.MeshBasicMaterial({ color: "#1a2438", toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.z = 0.105;
    mesh.userData.poster = ex.index;
    pg.add(mesh);
    fade.push({ mat, k: 0, ready: false });

    box(0.7, 0.05, 0.05, S.brass, 0, h / 2 + 0.34, 0.32, pg);
    box(0.04, 0.3, 0.04, S.brass, 0, h / 2 + 0.2, 0.2, pg);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), S.bulb);
    lens.position.set(0, h / 2 + 0.3, 0.34);
    pg.add(lens);

    const plate = makePlate(S, [[e.title.toUpperCase(), 40, "#FCFBF9"], [e.venue, 26, COLORS.gold]], 1.7, 0.5);
    plate.position.set(0, -h / 2 - 0.5, 0.06);
    pg.add(plate);

    poster = { mesh, mat, glowMat, index: ex.index };
    lampSpot = new THREE.Vector3(ps * (half - 0.9), 0, cz + w / 2 + 1.1);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.82, 14), lambert(COLORS.mahogany));
    ped.position.set(lampSpot.x, 0.41, lampSpot.z);
    g.add(ped);
    box(0.5, 0.05, 0.5, S.gold, lampSpot.x, 0.84, lampSpot.z, g);
  }

  // photo wall on the door wall's longer solid stretch (or the one big group photo in the closing hall)
  const photos: PhotoSlot[] = [];
  const n = photoCount;
  const big = last;
  const pw = big ? 2.6 : 1.05;
  const ph = big ? 1.75 : 0.79;
  const cols = big ? 1 : Math.min(3, n);
  const rows = Math.ceil(n / Math.max(1, cols));
  for (let k = 0; k < n; k++) {
    const col = k % cols;
    const row = Math.floor(k / cols);
    const f = buildPhotoFrame(S, pw, ph);
    const side = spec.photoSide;
    f.group.position.set(side * (half - wall - 0.06), big ? 2.4 : rows === 1 ? 2.3 : row === 0 ? 3.0 : 1.7, (big ? cz : spec.photoZ) + (col - (cols - 1) / 2) * 1.3);
    f.group.rotation.y = -side * (Math.PI / 2);
    f.mesh.userData.photo = k;
    g.add(f.group);
    photos.push({ mesh: f.mesh, mat: f.mat, w: pw, h: ph, index: k });
    fade.push({ mat: f.mat, k: 0, ready: false });
  }

  const setHue = (h: number, s: number) => {
    const H0 = h / 360;
    const S0 = Math.min(0.14, Math.max(0.05, (s / 100) * 0.16));
    const sr = THREE.SRGBColorSpace;
    // Soft museum limestone plaster subtly tinted by the poster; keeps warm oak floor & royal navy joinery minimal and cohesive
    const tint = new THREE.Color().setHSL(H0, S0, 0.88, sr);
    const stone = new THREE.Color("#efeae0");
    wallMat.color.copy(stone).lerp(tint, 0.55);
    const wainTint = new THREE.Color().setHSL(H0, 0.38, 0.17, sr);
    wainMat.color.set("#14243f").lerp(wainTint, 0.35);
    ceilMat.color.set("#0d182b").lerp(wainTint, 0.25);
    floorMat.color.set("#d8c2a6");
    rugMat.color.set("#1a2b4c").lerp(new THREE.Color().setHSL(H0, 0.42, 0.24, sr), 0.3);
    return `#${new THREE.Color().setHSL(H0, Math.min(0.68, Math.max(0.35, (s / 100) * 0.65)), 0.54, sr).getHexString(sr)}`;
  };

  return { index: i, spec, group: g, setHue, poster, photos, lampSpot, fade, center: new THREE.Vector3(0, 0, cz) };
}
