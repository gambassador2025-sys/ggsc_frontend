import * as THREE from "three";
import { BEAT_META, EVENTS, LAST_ROOM, PLACEMENTS, ROOM, SPECS, toWorld, type BeatMeta } from "./tourData";

/**
 * Turns the beat list (tourData) into camera and guide geometry.
 * Everything here is a pure function of scroll position: stops hold a pose, moves follow smooth curves.
 */
export interface Pose {
  cam: THREE.Vector3;
  look: THREE.Vector3;
}

export interface Stop {
  x: number;
  z: number;
  pose: Pose;
  /** world xz of what the guide points at, or null */
  point: [number, number] | null;
  /** world facing (radians) and which hand to raise, decided up front so nothing flips mid-beat */
  omega: number;
  mirror: 1 | -1;
}

export interface Beat {
  meta: BeatMeta;
  stop?: Stop;
  /** for moves: where the guide, camera and the camera's target travel, and the stop they arrive at */
  guide?: THREE.CatmullRomCurve3;
  cam?: THREE.CatmullRomCurve3;
  look?: THREE.CatmullRomCurve3;
  to?: Stop;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const angDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// Local (room frame) -> world points
const P = (room: number, lx: number, ly: number, lz: number) => {
  const [x, z] = toWorld(PLACEMENTS[room], lx, lz);
  return v3(x, ly, z);
};

function makeStop(gx: number, gz: number, pose: Pose, point: [number, number] | null): Stop {
  const wc = Math.atan2(pose.cam.x - gx, pose.cam.z - gz); // face the visitor...
  let omega = wc;
  let mirror: 1 | -1 = 1;
  if (point) {
    const wp = Math.atan2(point[0] - gx, point[1] - gz);
    omega = wc + 0.3 * angDiff(wp, wc); // ...turned a little towards what he is showing
    const dx = point[0] - gx;
    const dz = point[1] - gz;
    const d = Math.hypot(dx, dz) || 1;
    // the raised arm points along (cos w, -sin w) * mirror
    mirror = (dx / d) * Math.cos(omega) - (dz / d) * Math.sin(omega) >= 0 ? 1 : -1;
  }
  return { x: gx, z: gz, pose, point, omega, mirror };
}

function revealStop(room: number): Stop {
  const cz = -ROOM.L / 2;
  const g = P(room, 0, 0, cz - 0.5);
  const pose = { cam: P(room, 0, 1.72, -1.05), look: P(room, 0, 1.38, -6.0) };
  return makeStop(g.x, g.z, pose, null);
}

function closingStop(): Stop {
  const g = P(LAST_ROOM, -1.35, 0, -5.2);
  return makeStop(g.x, g.z, { cam: P(LAST_ROOM, 0, 1.78, -1.1), look: P(LAST_ROOM, 0, 1.4, -7.2) }, null);
}

// Keep camera well clear of front doors (z <= -1.75) and frame Geo full-body beside the wall exhibit
function wallStop(room: number, side: 1 | -1, zc: number, portrait: boolean): Stop {
  const frontHalf = zc > -3.8;
  const camZ = frontHalf
    ? Math.max(-8.2, zc - (portrait ? 3.5 : 3.9))
    : Math.min(-1.75, zc + (portrait ? 3.4 : 3.7));
  const gz = frontHalf ? Math.min(camZ + 1.9, zc - 1.25) : Math.min(camZ - 1.85, zc + 1.35);
  const gx = side * (portrait ? 1.85 : 2.1);
  const cam = portrait ? P(room, -side * 2.45, 1.78, camZ) : P(room, -side * 2.2, 1.74, camZ);
  const look = portrait ? P(room, side * 2.75, 1.55, zc) : P(room, side * 1.7, 1.48, zc);
  const g = P(room, gx, 0, gz);
  const t = P(room, side * (ROOM.half - 0.3), 0, zc);
  return makeStop(g.x, g.z, { cam, look }, [t.x, t.z]);
}

const curve = (pts: THREE.Vector3[]) => new THREE.CatmullRomCurve3(pts, false, "centripetal");

function hop(a: Stop, b: Stop): Pick<Beat, "guide" | "cam" | "look" | "to"> {
  return {
    guide: curve([v3(a.x, 0, a.z), v3(b.x, 0, b.z)]),
    cam: curve([a.pose.cam, b.pose.cam]),
    look: curve([a.pose.look, b.pose.look]),
    to: b,
  };
}

function throughDoor(room: number, a: Stop, b: Stop): Pick<Beat, "guide" | "cam" | "look" | "to"> {
  const ex = SPECS[room].exit!;
  const s = ex.side;
  const h = ROOM.half;
  const next = room + 1;
  const pt = (r: number, lx: number, lz: number) => P(r, lx, 0, lz);
  return {
    guide: curve([v3(a.x, 0, a.z), pt(room, s * (h - 2.8), ex.z), pt(room, s * (h - 1.4), ex.z), pt(next, 0, -0.9), v3(b.x, 0, b.z)]),
    cam: curve([a.pose.cam, P(room, s * (h - 3.4), 1.78, ex.z), P(room, s * (h - 1.35), 1.78, ex.z), b.pose.cam]),
    look: curve([a.pose.look, P(next, 0, 1.35, -3.2), b.pose.look]),
    to: b,
  };
}

export function buildBeats(portrait: boolean): Beat[] {
  const beats: Beat[] = [];
  const reveal = EVENTS.map((_, i) => revealStop(i));
  const closing = closingStop();

  // where the intro leaves the guide and camera (see applyIntro in MuseumCanvas)
  const foyer: Stop = {
    x: -2.0,
    z: 0.8,
    pose: { cam: v3(0, 1.9, 6.5), look: v3(0, 2.4, 0) },
    point: null,
    omega: 0.25,
    mirror: 1,
  };
  const doorFront = v3(0, 0, 0.9);
  const doorBack = v3(0, 0, -0.9);

  let prev: Stop | null = null; // last stop of the previous room
  let prevRoom = -1;

  for (const meta of BEAT_META) {
    if (meta.id === "intro") {
      beats.push({ meta });
      continue;
    }
    if (meta.id === "enter") {
      const b = reveal[0];
      beats.push({
        meta,
        guide: curve([v3(foyer.x, 0, foyer.z), doorFront, doorBack, v3(b.x, 0, b.z)]),
        cam: curve([foyer.pose.cam, P(0, 0, 1.75, 1.6), b.pose.cam]),
        look: curve([foyer.pose.look, b.pose.look]),
        to: b,
      });
      prev = foyer;
      prevRoom = -1;
      continue;
    }
    if (meta.kind === "stop") {
      let stop: Stop;
      if (meta.id === "reveal") stop = reveal[meta.room];
      else if (meta.id === "poster") stop = wallStop(meta.room, SPECS[meta.room].posterSide, -ROOM.L / 2, portrait);
      else if (meta.id === "photos") stop = wallStop(meta.room, SPECS[meta.room].photoSide, SPECS[meta.room].photoZ, portrait);
      else stop = closing;
      beats.push({ meta, stop });
      prev = stop;
      prevRoom = meta.room;
      continue;
    }
    // a move: find the stop that follows
    const i = beats.length;
    const nextMeta = BEAT_META[i + 1];
    let to: Stop;
    if (nextMeta.id === "reveal") to = reveal[nextMeta.room];
    else if (nextMeta.id === "poster") to = wallStop(nextMeta.room, SPECS[nextMeta.room].posterSide, -ROOM.L / 2, portrait);
    else if (nextMeta.id === "photos") to = wallStop(nextMeta.room, SPECS[nextMeta.room].photoSide, SPECS[nextMeta.room].photoZ, portrait);
    else to = closing;
    const a = prev!;
    beats.push({ meta, ...(nextMeta.room !== prevRoom ? throughDoor(prevRoom, a, to) : hop(a, to)) });
  }
  return beats;
}

/** beat index and 0..1 progress inside it for a scroll position given in screen heights */
export function locate(beats: Beat[], y: number): { i: number; f: number } {
  let acc = 0;
  for (let i = 0; i < beats.length; i++) {
    const len = beats[i].meta.len;
    if (y < acc + len || i === beats.length - 1) return { i, f: Math.min(1, Math.max(0, (y - acc) / len)) };
    acc += len;
  }
  return { i: 0, f: 0 };
}

/** same thing the other way: continuous beat coordinate (beat index + progress) -> scroll position */
export function starts(beats: Beat[]) {
  const out: number[] = [];
  let acc = 0;
  for (const b of beats) {
    out.push(acc);
    acc += b.meta.len;
  }
  return out;
}
