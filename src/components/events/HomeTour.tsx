import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { COMMUNITY_MOMENT, MUSEUM_EXHIBITS, type MuseumExhibit, type MuseumMoment } from "./museumExhibits";
import "./tour.css";

/* ------------------------------------------------------------------ */
/*  Edit these to change the guide's name or add hand-written lines.   */
/* ------------------------------------------------------------------ */
const GUIDE = "Geo";

/** Personified organizer-voice storytelling per event room */
const STORY_OVERRIDES: Record<string, Partial<{ intro: string; poster: string; moments: string; outro: string }>> = {
  cydropreneur: {
    intro: "Welcome into Room 1 — Cydropreneur! Back on August 8th, 2026, we packed FICCI Auditorium from 10 AM onwards with our Innovation Cell and four departments.",
    poster: "Take a look at our keynote poster — 'Your Next Line of Code Could Be a Company.' We built this day around live Android Studio, Gemini AI, and product pitching.",
    moments: "Look along this wall — real frames from inside the hall: packed laptop aisles, whiteboard breakdowns, and live mentor Q&As. Tap any frame to step closer!",
    outro: "We watched so many raw ideas turn into working demos in one afternoon. Ready for mystery? Follow me through the door into Chamber of Secrets.",
  },
  "chamber-of-secrets": {
    intro: "Step into Room 2 — Chamber of Secrets! On Feb 7th, 2026, we turned all of UEM Kolkata into a live campus-wide cipher trail.",
    poster: "See that crest on the poster? Squads raced checkpoint to checkpoint decoding clues and logic riddles against the clock to unlock the final Vault.",
    moments: "These candid snapshots still make me smile — teams huddled by the desk, briefings on the board, and that final dash to solve the last mystery.",
    outro: "Nothing matched the energy of squads sprinting across campus with clue sheets! Next room brings three nights of pure arena chaos — Game Night.",
  },
  "game-night": {
    intro: "You just walked into Room 3 — Game Night! From April 28th to 30th, 2026, three late nights transformed our Student Center into a multi-arena tournament.",
    poster: "Look up at the poster — six escalating stages: Start, Build, Debug, Strategy, Execute, and Victory. Even debugging turned into a crowd sport!",
    outro: "Three nights, live leaderboards, and nonstop cheering with CST, CSIT, CSE(CS), and CSE(NW). Follow me into Room 4 for a pure coding sprint.",
  },
  "coding-ninja": {
    intro: "Quiet focus in Room 4 — Coding Ninja! October 19th, 2025 inside Lab 4, where it was strictly clock vs code from 8 PM to 9 PM on HackerRank.",
    poster: "Keep your eyes on the poster — 'Think · Code · Conquer.' One clean hour for 1st to 3rd year coders to test speed, logic, and edge cases.",
    outro: "Submissions kept flying onto the leaderboard right up to 9 PM! Next room slows time right down — let's open the door to Untold Perception.",
  },
  "untold-perception": {
    intro: "Slow down as you step into Room 5 — Untold Perception. Running Sept 26 to Oct 4, 2025 inside Creative Hall, this room celebrates visual storytelling.",
    poster: "Here is the heart of the exhibit — 'Visualisation of the Six Senses.' We challenged photographers to frame sight, sound, touch, and intuition in a single shot.",
    outro: "When results came out on October 11th, every photograph felt deeply personal. One final event room remains before the archive — MystiCanvas!",
  },
  mysticanvas: {
    intro: "And here is Room 6 — MystiCanvas! Back on September 24th, 2025, student designers met online to translate tech concepts into bold visual posters.",
    poster: "Look closely at the poster details — 'Where Creativity Meets Canvas.' Every stroke balanced artistic expression with GGSC's visual identity.",
    outro: "That wraps up every event room in our house! Walk with me through this last arch — I saved our favorite community wall for the end.",
  },
};

type Pose = "rest" | "wave" | "poster" | "photos" | "door";
type Wall = "lobby" | "intro" | "poster" | "photos" | "door" | "finale";
interface Step { text: string; pose: Pose; wall: Wall }
interface Pal { top: string; wall: string; deep: string; floor: string; rail: string; door: string; glow: string }
interface Room {
  id: string;
  label: string;
  kind: "lobby" | "event" | "finale";
  exhibit?: MuseumExhibit;
  pal: Pal;
  steps: Step[];
}
interface Hue { h: number; s: number }

const EVENTS = MUSEUM_EXHIBITS.filter((e) => e.event);
const WALL_ORDER: Record<Wall, number> = { lobby: 0, finale: 0, intro: 1, poster: 2, photos: 3, door: 4 };
const TILT = [-1.4, 1, -0.8, 1.3, -1, 0.8];

/* ---------------------------- colour ------------------------------ */
function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h, s, l };
}

function hexToHue(hex: string): Hue {
  const m = hex.replace("#", "");
  const n = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m, 16);
  const { h, s } = rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
  return { h, s: s * 100 };
}

/** Reads a poster into a 24px canvas and returns its dominant hue (weighted by how colourful each pixel is). */
async function sampleHue(src: string): Promise<Hue | null> {
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 24;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return null;
    g.drawImage(img, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data;
    let x = 0, y = 0, w = 0, sat = 0;
    for (let i = 0; i < d.length; i += 4) {
      const { h, s, l } = rgbToHsl(d[i], d[i + 1], d[i + 2]);
      const wt = s * (1 - Math.abs(2 * l - 1));
      x += Math.cos((h * Math.PI) / 180) * wt;
      y += Math.sin((h * Math.PI) / 180) * wt;
      sat += s * wt;
      w += wt;
    }
    if (w < 0.8) return null;
    return { h: (Math.atan2(y, x) * 180) / Math.PI + (y < 0 ? 360 : 0), s: (sat / w) * 100 };
  } catch {
    return null;
  }
}

function usePosterHues(enabled: boolean) {
  const [hues, setHues] = useState<Record<string, Hue>>({});
  useEffect(() => {
    if (!enabled) return;
    let dead = false;
    (async () => {
      for (const ex of EVENTS) {
        const h = await sampleHue(ex.event!.poster);
        if (dead) return;
        if (h) setHues((p) => ({ ...p, [ex.id]: h }));
        await new Promise((r) => setTimeout(r, 60));
      }
    })();
    return () => { dead = true; };
  }, [enabled]);
  return hues;
}

const mkPal = (h: number, s: number, rail?: string): Pal => {
  const S = Math.round(Math.min(46, Math.max(22, s * 0.65)));
  const R = Math.round(h);
  return {
    top: `hsl(${R} ${S}% 30%)`,
    wall: `hsl(${R} ${S}% 21%)`,
    deep: `hsl(${R} ${S}% 14%)`,
    floor: `hsl(${R} ${Math.round(S * 0.65)}% 9%)`,
    rail: rail ?? `hsl(${R} ${Math.min(72, S + 18)}% 70%)`,
    door: `hsl(${R} ${S}% 36%)`,
    glow: `hsl(${R} 80% 74% / 0.24)`,
  };
};

/* ---------------------------- story ------------------------------- */
const plain = (t: string) => t.trim().replace(/[.!?\s]+$/, "");
const list = (a: string[]) => (a.length <= 1 ? a[0] ?? "" : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

function chunk(text: string, max = 175): string[] {
  const parts = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [text];
  const out: string[] = [];
  for (const p of parts) {
    const t = p.trim();
    if (!t) continue;
    if (out.length && (out[out.length - 1] + " " + t).length <= max) out[out.length - 1] += " " + t;
    else out.push(t);
  }
  return out;
}

function buildRooms(hues: Record<string, Hue>): Room[] {
  const navy = mkPal(222, 40, "#c9a24a");
  const rooms: Room[] = [
    {
      id: "lobby",
      label: "Entrance",
      kind: "lobby",
      pal: navy,
      steps: [
        { text: `Hello, and welcome home! I'm ${GUIDE}, and I look after GGSC at UEM Kolkata. Come in, come in — let me show you around.`, pose: "wave", wall: "lobby" },
        { text: `Every room in this house is one of our events. Each has its poster on the wall and a story I'd love to tell you. Shall we begin?`, pose: "door", wall: "door" },
      ],
    },
  ];

  EVENTS.forEach((ex, i) => {
    const ev = ex.event!;
    const hue = hues[ex.id] ?? hexToHue(ev.accentColor ?? "#c9a24a");
    const next = EVENTS[i + 1]?.event;
    const o = STORY_OVERRIDES[ex.id] ?? {};
    const steps: Step[] = [
      {
        text: o.intro ?? `Welcome to Room ${i + 1} — ${ev.title}! ${ev.date} at ${ev.venue}. Step inside and let me show you what happened here.`,
        pose: "wave",
        wall: "intro",
      },
      {
        text: o.poster ?? `Have a look at the poster on the wall — ${ev.tagline}`,
        pose: "poster",
        wall: "poster",
      },
    ];
    if (!o.poster) {
      chunk(ev.desc).forEach((t) => steps.push({ text: t, pose: "poster", wall: "poster" }));
      const hl = ev.highlights.map(plain).filter(Boolean).slice(0, 3);
      if (hl.length) steps.push({ text: `What stands out most: ${list(hl)}.`, pose: "poster", wall: "poster" });
    }
    if (ex.moments.length) {
      steps.push({
        text: o.moments ?? `And this wall is the day itself — real photos from the room. Tap any frame if you'd like a closer look.`,
        pose: "photos",
        wall: "photos",
      });
    }
    steps.push({
      text: o.outro ?? (next ? `That's ${ev.title}. Shall we move along? Next door is ${next.title}.` : `That's ${ev.title}. Come along — there's one last room, and it's my favourite.`),
      pose: "door",
      wall: "door",
    });
    rooms.push({ id: ex.id, label: ev.title, kind: "event", exhibit: ex, pal: mkPal(hue.h, hue.s), steps });
  });

  rooms.push({
    id: "finale",
    label: "Archive",
    kind: "finale",
    pal: navy,
    steps: [
      { text: `And that's the whole house! Every room was filled by people who showed up, asked questions and stayed a little too late. That's GGSC.`, pose: "wave", wall: "finale" },
      { text: `If you'd rather wander on your own, the archive keeps every photo in one place. Want to see it?`, pose: "poster", wall: "finale" },
    ],
  });
  return rooms;
}

/* ---------------------------- robot ------------------------------- */
const ARM: Record<Pose, number> = { rest: 6, wave: -150, poster: -122, photos: -106, door: -94 };

function Robot({ pose, talking, walking }: { pose: Pose; talking: boolean; walking: boolean }) {
  return (
    <div className={`tour-robot ${walking ? "is-walking" : ""}`}>
      <svg viewBox="0 0 120 160" className="block h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="tourBrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f1dca4" />
            <stop offset="1" stopColor="#c9a24a" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="153" rx="26" ry="4" fill="#000" opacity="0.28" />
        <path d="M44 128h32l-5 14H49z" fill="#0a1222" />
        <ellipse className="tour-bulb" cx="60" cy="145" rx="13" ry="3" fill="#f1dca4" />
        <rect x="32" y="70" width="56" height="62" rx="22" fill="url(#tourBrass)" />
        <rect x="44" y="88" width="32" height="22" rx="8" fill="#0a1222" />
        <circle cx="51" cy="99" r="3" fill="#4285F4" />
        <circle cx="58" cy="99" r="3" fill="#EA4335" />
        <circle cx="65" cy="99" r="3" fill="#FBBC05" />
        <circle cx="72" cy="99" r="3" fill="#34A853" />
        <g style={{ transformOrigin: "34px 84px", transform: "rotate(8deg)" }}>
          <rect x="28" y="80" width="12" height="34" rx="6" fill="#0a1222" />
          <circle cx="34" cy="116" r="6.5" fill="url(#tourBrass)" />
        </g>
        <g
          className={`tour-arm ${pose === "wave" ? "is-wave" : ""}`}
          style={{ transformOrigin: "86px 84px", transform: pose === "wave" ? undefined : `rotate(${ARM[pose]}deg)` }}
        >
          <rect x="80" y="80" width="12" height="34" rx="6" fill="#0a1222" />
          <circle cx="86" cy="116" r="7" fill="url(#tourBrass)" />
        </g>
        <rect x="52" y="64" width="16" height="9" fill="#0a1222" />
        <rect x="18" y="34" width="8" height="17" rx="3" fill="url(#tourBrass)" />
        <rect x="94" y="34" width="8" height="17" rx="3" fill="url(#tourBrass)" />
        <rect x="24" y="18" width="72" height="50" rx="22" fill="#0a1222" stroke="#c9a24a" strokeWidth="2.5" />
        <rect x="32" y="26" width="56" height="34" rx="14" fill="#FCFBF9" />
        <ellipse className="tour-eye" cx="50" cy="42" rx="4.5" ry="6" fill="#0a1222" />
        <ellipse className="tour-eye" cx="70" cy="42" rx="4.5" ry="6" fill="#0a1222" />
        <circle cx="42" cy="51" r="3.4" fill="#f1dca4" opacity="0.8" />
        <circle cx="78" cy="51" r="3.4" fill="#f1dca4" opacity="0.8" />
        {talking ? (
          <ellipse className="tour-mouth" cx="60" cy="52" rx="5" ry="4" fill="#0a1222" />
        ) : (
          <path d="M52 50q8 7 16 0" stroke="#0a1222" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        )}
        <path d="M60 18V8" stroke="#c9a24a" strokeWidth="3" strokeLinecap="round" />
        <circle className="tour-bulb" cx="60" cy="6" r="4.5" fill="#f1dca4" />
      </svg>
    </div>
  );
}

/* --------------------------- typewriter --------------------------- */
function Typewriter({ text, instant, onTalk }: { text: string; instant: boolean; onTalk: (v: boolean) => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (instant) {
      setN(text.length);
      onTalk(false);
      return;
    }
    setN(0);
    onTalk(true);
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setN(i);
      if (i >= text.length) {
        window.clearInterval(id);
        onTalk(false);
      }
    }, 24);
    return () => window.clearInterval(id);
  }, [text, instant, onTalk]);
  return (
    <span className="grid">
      <span className="invisible col-start-1 row-start-1">{text}</span>
      <span className="col-start-1 row-start-1">{text.slice(0, n)}</span>
    </span>
  );
}

/* ----------------------------- scene ------------------------------ */
interface SceneProps {
  room: Room;
  step: number;
  nextPal: Pal | null;
  nextLabel: string;
  roomNo: number;
  onPoster: (i: number) => void;
  onMoment: (title: string, moments: MuseumMoment[], i: number) => void;
  onNext: () => void;
  onArchive: () => void;
}

function Scene({ room, step, nextPal, nextLabel, roomNo, onPoster, onMoment, onNext, onArchive }: SceneProps) {
  const wall = room.steps[step].wall;
  const cur = WALL_ORDER[wall];
  const { pal } = room;
  const ex = room.exhibit;
  const ev = ex?.event;

  const layer = (order: number, on: boolean): CSSProperties => ({
    opacity: on ? 1 : 0,
    transform: on ? "none" : `translate3d(${cur > order ? "-6%" : "6%"},0,0)`,
    visibility: on ? "visible" : "hidden",
    pointerEvents: on ? "auto" : "none",
    transition: `opacity .5s ease, transform .6s cubic-bezier(.22,1,.36,1), visibility 0s linear ${on ? 0 : 0.6}s`,
  });
  const area = "absolute inset-x-0 top-[11%] bottom-[44%] sm:bottom-[38%] md:top-[11%] md:bottom-[34%] flex items-center justify-center";

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* room shell */}
      <div className="absolute inset-x-0 top-0 bottom-[30%]" style={{ background: `linear-gradient(180deg, ${pal.top}, ${pal.wall} 85%)` }} />
      <div className="absolute inset-x-0 bottom-[11%] h-[19%]" style={{ background: pal.deep, borderTop: `1px solid ${pal.rail}55` }} />
      <div className="absolute inset-x-0 bottom-0 h-[11%]" style={{ background: `linear-gradient(180deg, ${pal.floor}, #05080f)`, borderTop: `2px solid ${pal.rail}66` }} />
      <div className="absolute inset-x-0 top-0 h-[9px]" style={{ background: `${pal.rail}40` }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(70% 60% at 50% 12%, ${pal.glow}, transparent 70%)` }} />

      {/* nameplate */}
      <div className="absolute top-3 inset-x-0 z-10 flex justify-center px-14 pointer-events-none">
        <p
          className="max-w-full truncate rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#FCFBF9] backdrop-blur-sm sm:text-[11px]"
          style={{ background: "#0a122288", borderColor: `${pal.rail}88` }}
        >
          {room.kind === "event" ? `Room ${String(roomNo).padStart(2, "0")} · ${ev!.code}` : room.kind === "lobby" ? "The Entrance" : "The Archive"}
        </p>
      </div>

      {/* lobby */}
      {room.kind === "lobby" && (
        <div className={area} style={layer(0, wall === "lobby")}>
          <div className="px-6 text-center text-[#FCFBF9]">
            <div className="mx-auto mb-3 flex justify-center gap-1.5" aria-hidden="true">
              {["#4285F4", "#EA4335", "#FBBC05", "#34A853"].map((c) => (
                <span key={c} className="h-2 w-2 rounded-full" style={{ background: c }} />
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#f1dca4] sm:text-[11px]">GGSC · UEM Kolkata</p>
            <h3 className="mt-2 text-[clamp(2rem,7vw,4.5rem)] uppercase leading-[1.02] tracking-wide">Welcome home</h3>
            <div className="mx-auto mt-4 h-px w-24" style={{ background: pal.rail }} />
          </div>
        </div>
      )}

      {/* event room entrance plaque */}
      {room.kind === "event" && ev && (
        <div className={area} style={layer(1, wall === "intro")}>
          <div className="mx-auto max-w-lg px-6 text-center text-[#FCFBF9]">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em]"
              style={{ borderColor: `${pal.rail}80`, background: "#0a122277", color: pal.rail }}
            >
              <span>Room {String(roomNo).padStart(2, "0")}</span>
              <span>·</span>
              <span>{ev.tag}</span>
            </span>
            <h3 className="mt-3 text-[clamp(2rem,6vw,3.75rem)] uppercase leading-[1.02] tracking-wide text-[#FCFBF9]">
              {ev.title}
            </h3>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#FCFBF9]/75">
              {ev.date} · {ev.venue}
            </p>
            <div className="mx-auto mt-4 h-px w-24" style={{ background: pal.rail }} />
          </div>
        </div>
      )}

      {/* poster */}
      {room.kind === "event" && ex && ev && (
        <div className={area} style={layer(2, wall === "poster")}>
          <div className="relative flex h-full max-w-[88%] flex-col items-center">
            <div className="h-[7px] w-24 rounded-full bg-gradient-to-b from-[#f1dca4] to-[#c9a24a] shadow-[0_6px_20px_rgba(241,220,164,0.45)]" />
            <button
              type="button"
              onClick={() => onPoster(ex.index)}
              aria-label={`Open the ${ev.title} poster`}
              className="mt-1 min-h-0 flex-1 cursor-zoom-in overflow-hidden rounded-[3px] border-[5px] border-[#f4ead2] bg-[#f4ead2] shadow-[0_18px_40px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:scale-[1.015]"
              style={{ aspectRatio: String(ex.aspect) }}
            >
              <img src={ev.poster} alt={`${ev.title} poster`} decoding="async" draggable={false} className="h-full w-full object-cover" />
            </button>
          </div>
        </div>
      )}

      {/* photo wall */}
      {room.kind === "event" && ex && ex.moments.length > 0 && (
        <div className={area} style={layer(3, wall === "photos")}>
          <div className="grid w-[min(92%,660px)] grid-cols-3 gap-2 sm:gap-4">
            {ex.moments.slice(0, 6).map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onMoment(ev!.title, ex.moments, i)}
                aria-label={`Open photo: ${m.title}`}
                className="aspect-[4/3] cursor-zoom-in overflow-hidden rounded-[3px] border-[4px] border-[#f4ead2] bg-[#f4ead2] shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-105"
                style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}
              >
                {wall === "photos" && <img src={m.src} alt={m.title} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* door to the next room */}
      {room.kind !== "finale" && nextPal && (
        <div className={area} style={layer(4, wall === "door")}>
          <button type="button" onClick={onNext} aria-label={`Go to the next room: ${nextLabel}`} className="group flex h-full cursor-pointer flex-col items-center">
            <span className="mb-2 rounded-full border border-[#c9a24a]/70 bg-[#0a1222]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#f1dca4]">
              {nextLabel}
            </span>
            <span
              className="relative min-h-0 flex-1 overflow-hidden rounded-t-[999px] rounded-b-[4px] border-[5px] shadow-[0_18px_40px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-[1.03]"
              style={{ aspectRatio: "0.52", background: `linear-gradient(180deg, ${nextPal.door}, ${nextPal.wall})`, borderColor: nextPal.rail }}
            >
              <span className="absolute inset-x-[14%] top-[16%] bottom-[8%] rounded-t-[999px] border border-white/20" />
              <span className="absolute right-[12%] top-[56%] h-3 w-3 rounded-full bg-gradient-to-b from-[#f1dca4] to-[#c9a24a]" />
            </span>
          </button>
        </div>
      )}

      {/* finale */}
      {room.kind === "finale" && (
        <div className={area} style={layer(0, true)}>
          <div className="flex h-full max-w-[90%] flex-col items-center">
            <div className="h-[7px] w-24 rounded-full bg-gradient-to-b from-[#f1dca4] to-[#c9a24a] shadow-[0_6px_20px_rgba(241,220,164,0.45)]" />
            <button
              type="button"
              onClick={onArchive}
              aria-label="Open the photo archive"
              className="mt-1 min-h-0 flex-1 cursor-pointer overflow-hidden rounded-[3px] border-[5px] border-[#f4ead2] shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
              style={{ aspectRatio: "1.5" }}
            >
              <img src={COMMUNITY_MOMENT.src} alt={COMMUNITY_MOMENT.title} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------- the tour ---------------------------- */
interface Props {
  initialRoom?: number;
  onPoster: (index: number) => void;
  onMoment: (title: string, moments: MuseumMoment[], index: number) => void;
  onArchive: () => void;
}

export default function HomeTour({ initialRoom = 0, onPoster, onMoment, onArchive }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [near, setNear] = useState(false);
  const [live, setLive] = useState(false);
  const hues = usePosterHues(near);
  const rooms = useMemo(() => buildRooms(hues), [hues]);
  const [pos, setPos] = useState({ room: initialRoom, step: 0 });
  const [leave, setLeave] = useState<{ room: number; step: number; dir: 1 | -1 } | null>(null);
  const [fast, setFast] = useState(false);
  const [talking, setTalking] = useState(false);
  const posRef = useRef(pos);
  posRef.current = pos;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setLive(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  const go = useCallback(
    (room: number, step: number, dir: 1 | -1) => {
      const p = posRef.current;
      setLeave({ room: p.room, step: p.step, dir });
      setPos({ room, step });
      setFast(false);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setLeave(null), 700);
    },
    []
  );

  const next = useCallback(() => {
    const p = posRef.current;
    const r = rooms[p.room];
    if (p.step < r.steps.length - 1) {
      setPos({ room: p.room, step: p.step + 1 });
      setFast(false);
    } else if (p.room < rooms.length - 1) go(p.room + 1, 0, 1);
    else onArchive();
  }, [go, onArchive, rooms]);

  const back = useCallback(() => {
    const p = posRef.current;
    if (p.step > 0) {
      setPos({ room: p.room, step: p.step - 1 });
      setFast(false);
    } else if (p.room > 0) go(p.room - 1, rooms[p.room - 1].steps.length - 1, -1);
  }, [go, rooms]);

  const room = rooms[pos.room];
  const step = room.steps[pos.step];
  const atEnd = pos.step === room.steps.length - 1;
  const nextLabelBtn = !atEnd
    ? "Continue"
    : pos.room === 0
    ? "Start the tour"
    : pos.room < rooms.length - 1
    ? "Next room →"
    : "Open the archive";

  const sceneProps = (i: number, st: number) => ({
    room: rooms[i],
    step: st,
    nextPal: rooms[i + 1]?.pal ?? null,
    nextLabel: rooms[i + 1]?.label ?? "",
    roomNo: i,
    onPoster,
    onMoment,
    onNext: next,
    onArchive,
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div
        ref={rootRef}
        data-live={live}
        tabIndex={0}
        aria-label="Home tour of GGSC events"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next();
          if (e.key === "ArrowLeft") back();
        }}
        className="tour relative h-[min(84svh,700px)] min-h-[560px] w-full overflow-hidden rounded-[22px] border border-[#c9a24a]/45 bg-[#0a1222] shadow-[0_24px_60px_rgba(10,18,34,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[#c9a24a] sm:rounded-[28px] md:h-[min(86svh,780px)]"
      >
        {leave && (
          <div className="tour-scene tour-out absolute inset-0" style={{ "--dx": `${leave.dir * 8}%` } as CSSProperties} aria-hidden="true">
            <Scene {...sceneProps(leave.room, leave.step)} />
          </div>
        )}
        <div key={pos.room} className="tour-scene tour-in absolute inset-0" style={{ "--dx": `${(leave?.dir ?? 1) * 8}%` } as CSSProperties}>
          <Scene {...sceneProps(pos.room, pos.step)} />
        </div>

        {/* progress chip */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 hidden items-center gap-1.5 rounded-full border border-[#c9a24a]/40 bg-[#0a1222]/70 px-3 py-1.5 backdrop-blur-md sm:flex">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f1dca4]">
            Home tour · {pos.room + 1} / {rooms.length}
          </span>
        </div>

        {/* guide + dialogue */}
        <div className="absolute inset-x-2.5 bottom-2.5 z-30 flex items-end gap-1 md:inset-x-6 md:bottom-4 md:gap-4">
          <div className="w-[58px] shrink-0 sm:w-[86px] md:w-[132px]">
            <Robot pose={step.pose} talking={talking} walking={!!leave} />
          </div>
          <div
            key={`${pos.room}-${pos.step}`}
            onClick={() => setFast(true)}
            className="tour-bubble relative min-w-0 flex-1 rounded-2xl border border-[#c9a24a]/60 bg-[#FCFBF9] px-3.5 py-3 text-[#0a1222] shadow-[0_16px_40px_rgba(0,0,0,0.4)] md:max-w-[680px] md:px-5 md:py-4"
          >
            <span className="absolute -left-1.5 bottom-7 h-3 w-3 rotate-45 border-b border-l border-[#c9a24a]/60 bg-[#FCFBF9]" aria-hidden="true" />
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8a6a1f]">{GUIDE} · your guide</p>
              <div className="flex gap-1" aria-hidden="true">
                {room.steps.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-full transition-all ${i === pos.step ? "w-4 bg-[#0a1222]" : "w-1.5 bg-[#0a1222]/25"}`} />
                ))}
              </div>
            </div>
            <p aria-live="polite" className="mt-1.5 text-[14px] leading-[1.5] md:text-[17px]">
              <Typewriter text={step.text} instant={fast} onTalk={setTalking} />
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                disabled={pos.room === 0 && pos.step === 0}
                onClick={(e) => { e.stopPropagation(); back(); }}
                className="cursor-pointer rounded-full border border-[#0a1222]/25 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors hover:border-[#0a1222] disabled:cursor-default disabled:opacity-30"
              >
                Back
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="ml-auto cursor-pointer rounded-full bg-[#0a1222] px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#FCFBF9] transition-colors hover:bg-[#8a6a1f]"
              >
                {nextLabelBtn}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* room pills */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible">
        {rooms.map((r, i) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={pos.room === i}
            onClick={() => i !== pos.room && go(i, 0, i > pos.room ? 1 : -1)}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors sm:text-xs ${
              pos.room === i ? "border-[#c9a24a] bg-[#0a1222] text-[#FCFBF9]" : "border-royal/25 bg-transparent text-royal-dark/80 hover:border-royal/60"
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: r.pal.rail }} />
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
