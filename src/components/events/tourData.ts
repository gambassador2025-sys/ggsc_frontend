import { MUSEUM_EXHIBITS, type MuseumExhibit } from "./museumExhibits";

/* ------------------------------------------------------------------ */
/*  Rename the guide or hand-write lines for an event (by event id).   */
/* ------------------------------------------------------------------ */
export const GUIDE = "Geo";
export const STORY_OVERRIDES: Record<string, Partial<{ reveal: string; poster: string; photos: string }>> = {
  // cydropreneur: { reveal: "…", poster: "…", photos: "…" },
};

/** Every room is 10 x 9.5 x 5.6. Its local frame: the entrance is in the middle of the front wall at z = 0, the room runs back to z = -L. */
export const ROOM = { half: 5, W: 10, L: 9.5, H: 5.6, posterY: 2.35, wall: 0.2 };

export const EVENTS: MuseumExhibit[] = MUSEUM_EXHIBITS.filter((e) => e.kind === "poster");
export const LAST_ROOM = EVENTS.length; // the closing hall with the archive terminal
export const ROOM_COUNT = EVENTS.length + 1;

/* ------------------------------ house layout ------------------------------ */
// Each event room has one exit door in a side wall: +1 is the right-hand wall, -1 the left.
// Alternating the side (and how far along the wall the door sits) is what makes the house turn.
const EXIT_SIDES: Array<1 | -1> = [1, -1, -1, 1, -1, 1];
const EXIT_Z = [-7.0, -3.8];

export interface RoomSpec {
  index: number;
  exit: { side: 1 | -1; z: number } | null;
  /** wall the poster hangs on (always opposite the door) */
  posterSide: 1 | -1;
  /** wall the photo frames hang on, and where along it */
  photoSide: 1 | -1;
  photoZ: number;
}

export const SPECS: RoomSpec[] = Array.from({ length: ROOM_COUNT }, (_, i) => {
  if (i === LAST_ROOM) return { index: i, exit: null, posterSide: 1, photoSide: 1, photoZ: -ROOM.L / 2 };
  const side = EXIT_SIDES[i % EXIT_SIDES.length];
  const z = EXIT_Z[i % EXIT_Z.length];
  // photos go on the longer solid stretch of the door wall
  const front = -0.2 - (z + 1.5);
  const rear = z - 1.5 + (ROOM.L - 0.2);
  const photoZ = front >= rear ? (-0.2 + (z + 1.5)) / 2 : (z - 1.5 - (ROOM.L - 0.2)) / 2;
  return { index: i, exit: { side, z }, posterSide: (-side) as 1 | -1, photoSide: side, photoZ };
});

export interface Placement {
  x: number;
  z: number;
  yaw: number;
}

/** World position and rotation of each room, found by walking out of each door into the next room. */
export const PLACEMENTS: Placement[] = (() => {
  const out: Placement[] = [];
  let p: Placement = { x: 0, z: -0.4, yaw: 0 }; // 0.4 behind the foyer's door wall
  for (let i = 0; i < ROOM_COUNT; i++) {
    out.push(p);
    const ex = SPECS[i].exit;
    if (!ex) break;
    const [x, z] = toWorld(p, ex.side * ROOM.half, ex.z);
    p = { x, z, yaw: p.yaw + (ex.side === 1 ? -Math.PI / 2 : Math.PI / 2) };
  }
  return out;
})();

/** room-local (x, z) -> world (x, z) */
export function toWorld(p: Placement, lx: number, lz: number): [number, number] {
  const c = Math.cos(p.yaw);
  const s = Math.sin(p.yaw);
  return [p.x + lx * c + lz * s, p.z - lx * s + lz * c];
}

/* -------------------------------- dialogue -------------------------------- */
const plain = (t: string) => t.trim().replace(/[.!?\s]+$/, "");
const list = (a: string[]) => (a.length <= 1 ? a[0] ?? "" : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

function firstSentences(text: string, max: number) {
  const parts = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [text];
  let out = "";
  for (const p of parts) {
    const t = p.trim();
    if (out && (out + " " + t).length > max) break;
    out = out ? `${out} ${t}` : t;
  }
  return out.length > max ? out.slice(0, max - 1).trimEnd() + "…" : out;
}

const when = (d?: string, v?: string) => [d, v].filter(Boolean).join(", at ");

// Different openers per room so the guide never sounds like a template
const REVEAL: Array<(t: string, w: string) => string> = [
  (t, w) => `Come in, come in! This first room is ${t}. ${w}.`,
  (t, w) => `Mind the step. Welcome to ${t}. ${w}.`,
  (t, w) => `Ah, this next one is a favourite of mine: ${t}. ${w}.`,
  (t, w) => `Right this way. ${t} — ${w}.`,
  (t, w) => `Careful, it's a little crowded in here with memories. This is ${t}. ${w}.`,
  (t, w) => `And now the room I'm proudest of. ${t}. ${w}.`,
];
const POSTER: string[] = ["Look at this poster. ", "Come a little closer. ", "Have a look at this one! ", "Every poster has a story behind it. ", "This is where it all started. ", "I could stand here all day. "];
const PHOTOS: Array<(h: string) => string> = [
  (h) => `And these frames are from the day itself. People still talk about ${h}.`,
  (h) => `Here are the photos from that day. What I remember most: ${h}.`,
  (h) => `These pictures say it better than I can. ${h}, to name a few things.`,
  (h) => `Have a look at the wall of photos. ${h}. That was a good day.`,
  (h) => `A few photos from the day. I'd happily relive ${h}.`,
  (h) => `Take your time with these frames. ${h}.`,
];

export interface Lines {
  reveal: string;
  poster: string;
  photos: string;
}

export function linesFor(roomIndex: number): Lines {
  const ex = EVENTS[roomIndex];
  const ev = ex.event!;
  const o = STORY_OVERRIDES[ex.id] ?? {};
  const w = when(ev.date, ev.venue);
  const hl = ev.highlights.map(plain).filter(Boolean).slice(0, 3);
  const h = list(hl);
  const body = firstSentences(ev.desc || ev.tagline, 150);
  return {
    reveal: o.reveal ?? REVEAL[roomIndex % REVEAL.length](ev.title, w ? `${w.charAt(0).toUpperCase()}${w.slice(1)}` : "Another day we'll never forget").replace(/\.\./g, "."),
    poster: o.poster ?? `${POSTER[roomIndex % POSTER.length]}${body}`,
    photos: o.photos ?? (h ? PHOTOS[roomIndex % PHOTOS.length](h) : `And these frames are from the day itself.`),
  };
}

export const CLOSING = `And that's the whole house! Every room was filled by people who showed up, asked questions and stayed a little too late. That's GGSC. Come back any time.`;

/* -------------------------------- timeline -------------------------------- */
// Lengths are in screen heights of scrolling.
export const LEN = { intro: 2.2, enter: 0.9, reveal: 0.7, hop: 0.45, poster: 0.75, photos: 0.75, room: 0.95, closing: 1.3 };

export interface BeatMeta {
  id: "intro" | "enter" | "reveal" | "poster" | "photos" | "closing" | "hop" | "next";
  kind: "intro" | "stop" | "move";
  room: number;
  len: number;
  say?: string;
}

export function buildBeatMeta(): BeatMeta[] {
  const out: BeatMeta[] = [
    { id: "intro", kind: "intro", room: -1, len: LEN.intro, say: "I'm Geo — give me just a moment to draw back the curtains and welcome you inside!" },
    { id: "enter", kind: "move", room: 0, len: LEN.enter, say: "Right this way — follow me through the doors into the GGSC House!" },
  ];
  for (let i = 0; i < EVENTS.length; i++) {
    const l = linesFor(i);
    const hasPhotos = EVENTS[i].moments.length > 0;
    const nextTitle = EVENTS[i + 1]?.event?.title ?? "The Archive";
    out.push({ id: "reveal", kind: "stop", room: i, len: LEN.reveal, say: l.reveal });
    out.push({ id: "hop", kind: "move", room: i, len: LEN.hop, say: "Come take a closer look at the main event poster on this wall." });
    out.push({ id: "poster", kind: "stop", room: i, len: LEN.poster, say: l.poster });
    if (hasPhotos) {
      out.push({ id: "hop", kind: "move", room: i, len: LEN.hop, say: "Right across the room — let me show you the real moments from that day." });
      out.push({ id: "photos", kind: "stop", room: i, len: LEN.photos, say: l.photos });
    }
    out.push({
      id: "next",
      kind: "move",
      room: i + 1,
      len: LEN.room,
      say: i + 1 === LAST_ROOM ? "Through this final archway waits our Archive Hall." : `Come along through this archway into ${nextTitle}.`,
    });
  }
  out.push({ id: "closing", kind: "stop", room: LAST_ROOM, len: LEN.closing, say: CLOSING });
  return out;
}

export const BEAT_META = buildBeatMeta();
export const TOTAL_LEN = BEAT_META.reduce((a, b) => a + b.len, 0);
