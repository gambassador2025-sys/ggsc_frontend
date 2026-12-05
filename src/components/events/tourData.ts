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

// Warm, heartfelt memories per room so visitors feel the students & friendships behind every event
const REVEAL: Array<(t: string, w: string) => string> = [
  (t, w) => `Come on in! I still remember the excited morning chatter before our very first slide loaded — welcome to ${t}, ${w}.`,
  (t, w) => `Look around for a moment… you can almost hear footsteps echoing down the corridor! This is ${t}, ${w}.`,
  (t, w) => `Oh, I love this room — nobody wanted to log off when the night ended! Step into ${t}, ${w}.`,
  (t, w) => `Breathe in, focus mode! Sixty unforgettable minutes of friends leaning over glowing keyboards — welcome to ${t}, ${w}.`,
  (t, w) => `Slow your pace just a little in here… this gallery always feels like a warm hug. This is ${t}, ${w}.`,
  (t, w) => `And finally, the room closest to my heart — where tradition met pixels and imagination. Welcome to ${t}, ${w}.`,
];
const POSTER: string[] = [
  "Look closely at this poster — ",
  "Come stand right beside me for this one — ",
  "See this artwork on the wall? ",
  "Every single line on this poster brings someone's late-night smile back — ",
  "I could linger in front of this frame forever — ",
  "My favorite part of the whole journey starts right here — ",
];
const PHOTOS: Array<(h: string) => string> = [
  (h) => `And look at these real snapshots — strangers helping strangers debug like lifelong friends. Highlights that still warm my circuits: ${h}.`,
  (h) => `Right across here are the faces from that afternoon — so much laughter and teamwork around ${h}!`,
  (h) => `If photos could laugh out loud, this wall would be the loudest in the building — ${h}, cheered on past midnight.`,
  (h) => `Stand with me by these memories — every smile you see here made ${h} mean everything to us.`,
  (h) => `Just look at the quiet honesty captured in these frames — turning ${h} into memories we still talk about.`,
  (h) => `Each flyer on this wall carries a student's own brushstroke and heart — celebrating ${h}.`,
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
    reveal: o.reveal ?? REVEAL[roomIndex % REVEAL.length](ev.title, w || "a day our whole chapter remembers fondly").replace(/\.\./g, "."),
    poster: o.poster ?? `${POSTER[roomIndex % POSTER.length]}${body}`,
    photos: o.photos ?? (h ? PHOTOS[roomIndex % PHOTOS.length](h) : `These photos always remind me why showing up together matters most.`),
  };
}

export const CLOSING = `You walked through every single door with me — thank you from the bottom of my heart. Every poster and photo here only exists because students showed up with curiosity, helped one another, and stayed a little past sunset. That's GGSC — and there's always a spot saved for you.`;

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
    { id: "intro", kind: "intro", room: -1, len: LEN.intro, say: "Hi friend! I'm Geo — give me two steps to open the curtains and ring the welcome bell for you!" },
    { id: "enter", kind: "move", room: 0, len: LEN.enter, say: "Right this way! Walk with me through the doors — I can't wait to show you inside." },
  ];
  for (let i = 0; i < EVENTS.length; i++) {
    const l = linesFor(i);
    const hasPhotos = EVENTS[i].moments.length > 0;
    const nextTitle = EVENTS[i + 1]?.event?.title ?? "The Archive";
    out.push({ id: "reveal", kind: "stop", room: i, len: LEN.reveal, say: l.reveal });
    out.push({ id: "hop", kind: "move", room: i, len: LEN.hop, say: "Come closer with me to the main wall — let me show you how this one began!" });
    out.push({ id: "poster", kind: "stop", room: i, len: LEN.poster, say: l.poster });
    if (hasPhotos) {
      out.push({ id: "hop", kind: "move", room: i, len: LEN.hop, say: "Now turn just across the hall — these are the real smiles we captured that day." });
      out.push({ id: "photos", kind: "stop", room: i, len: LEN.photos, say: l.photos });
    }
    out.push({
      id: "next",
      kind: "move",
      room: i + 1,
      len: LEN.room,
      say: i + 1 === LAST_ROOM ? "One last doorway together — let's step into the GGSC Archive Hall." : `Step through this doorway with me into ${nextTitle}…`,
    });
  }
  out.push({ id: "closing", kind: "stop", room: LAST_ROOM, len: LEN.closing, say: CLOSING });
  return out;
}

export const BEAT_META = buildBeatMeta();
export const TOTAL_LEN = BEAT_META.reduce((a, b) => a + b.len, 0);
