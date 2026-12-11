import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import MuseumErrorBoundary from "./MuseumErrorBoundary";
import { smoothScroll } from "../smoothScroll";
import { COMMUNITY_MOMENT, MUSEUM_EXHIBITS } from "./museumExhibits";
import type { PickEvent } from "./MuseumCanvas";
import { BEAT_META, EVENTS, GUIDE, LAST_ROOM, LEN, ROOM_COUNT, TOTAL_LEN } from "./tourData";

const MuseumCanvas = lazy(() => import("./MuseumCanvas"));

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const seg = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

// Scroll position (in screen heights) where each room's tour begins
const ROOM_START: number[] = (() => {
  const out: number[] = [];
  let acc = 0;
  for (const b of BEAT_META) {
    if (b.id === "reveal" || b.id === "closing") out[b.room] = acc;
    acc += b.len;
  }
  return out;
})();

interface Props {
  initialRoom?: number;
  onArchive: () => void;
  onError: () => void;
}

export default function GuideTour({ initialRoom = 0, onArchive, onError }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);
  const inspectScrollRef = useRef<number | null>(null);

  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [beat, setBeat] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [colors, setColors] = useState<string[]>([]);
  const [inspected, setInspected] = useState<PickEvent | null>(null);

  // Mount the 3D scene when the section is nearby
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollToY = useCallback((y: number, smooth: boolean) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    smoothScroll(top + y * (stageRef.current?.clientHeight ?? window.innerHeight), !smooth);
  }, []);

  const skipAllEvents = useCallback(() => {
    setInspected(null);
    const team = document.getElementById("team");
    if (team) smoothScroll(team);
  }, []);

  // Coming from the archive grid: start in that room
  useEffect(() => {
    if (initialRoom > 0) requestAnimationFrame(() => scrollToY(ROOM_START[initialRoom] ?? 0, false));
  }, [initialRoom, scrollToY]);

  // Close inline dossier on Esc or when scrolling noticeably past the inspection spot
  useEffect(() => {
    if (!inspected) {
      inspectScrollRef.current = null;
      return;
    }
    inspectScrollRef.current = window.scrollY;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspected(null);
    };
    const onScrollDismiss = () => {
      if (inspectScrollRef.current !== null && Math.abs(window.scrollY - inspectScrollRef.current) > 150) {
        setInspected(null);
      }
    };
    addEventListener("keydown", onKey);
    addEventListener("scroll", onScrollDismiss, { passive: true });
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("scroll", onScrollDismiss);
    };
  }, [inspected]);

  // Scroll-linked DOM overlay bits: opening heading & end controls
  useEffect(() => {
    let raf = 0;
    let end = false;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const stage = stageRef.current;
      if (!wrap || !stage) return;
      const y = -wrap.getBoundingClientRect().top / stage.clientHeight;
      const intro = introRef.current;
      if (intro) {
        const a = 1 - seg(y, 0.08, 0.52);
        intro.style.opacity = a.toFixed(3);
        intro.style.transform = `translate3d(0, ${((1 - a) * -24).toFixed(1)}px, 0)`;
        intro.style.visibility = a < 0.01 ? "hidden" : "visible";
      }
      if (seamRef.current) seamRef.current.style.opacity = (1 - seg(y, 0.02, 0.4)).toFixed(3);
      const e = y > TOTAL_LEN - LEN.closing * 0.55;
      if (e !== end) {
        end = e;
        setAtEnd(e);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  const handlePick = useCallback(
    (e: PickEvent) => {
      if (e.kind === "terminal") onArchive();
      else setInspected(e);
    },
    [onArchive]
  );

  const handleColor = useCallback((room: number, hex: string) => {
    setColors((c) => {
      if (c[room] === hex) return c;
      const n = c.slice();
      n[room] = hex;
      return n;
    });
  }, []);
  const handleReady = useCallback(() => setReady(true), []);

  const meta = BEAT_META[beat] ?? BEAT_META[0];
  const room = meta.room;
  const ev = EVENTS[room]?.event;
  const accent = colors[room] ?? "#c9a24a";
  const say = meta.say ?? "";

  // Resolve details for the live zoomed-in 3D curatorial dossier box
  const inspectedRoomIndex = inspected
    ? inspected.kind === "poster"
      ? EVENTS.findIndex((x) => x.index === inspected.index)
      : inspected.kind === "photo"
        ? inspected.room
        : -1
    : -1;
  const inspectedEx = inspectedRoomIndex >= 0 ? EVENTS[inspectedRoomIndex] : null;
  const inspectedEvent = inspectedEx?.event ?? null;
  const inspectedMoments =
    inspectedRoomIndex === LAST_ROOM
      ? [COMMUNITY_MOMENT]
      : (inspectedEx?.moments ?? MUSEUM_EXHIBITS[inspectedRoomIndex]?.moments ?? []).slice(0, 6);
  const inspectedMoment = inspected?.kind === "photo" ? inspectedMoments[inspected.index] : null;
  const inspectedAccent = (inspectedRoomIndex >= 0 && colors[inspectedRoomIndex]) || "#c9a24a";

  return (
    <div ref={wrapRef} className="relative" style={{ height: `${(TOTAL_LEN + 1) * 100}svh` }}>
      <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden bg-[#0a1222]">
        {near && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
          <MuseumErrorBoundary onError={onError}>
            <Suspense fallback={null}>
              <MuseumCanvas
                wrapRef={wrapRef}
                bubbleRef={bubbleRef}
                progressRef={progressRef}
                inspected={inspected}
                onPick={handlePick}
                onBeat={setBeat}
                onColor={handleColor}
                onReady={handleReady}
                onError={onError}
              />
            </Suspense>
          </MuseumErrorBoundary>
          </div>
        )}

        {/* Soft entry from the About divider: the section's navy melts into the foyer, then clears as you scroll */}
        <div ref={seamRef} className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[40svh] bg-gradient-to-b from-[#0a1222] from-25% via-[#0a1222]/70 via-55% to-transparent" />

        {/* Opening: centered heading over the foyer */}
        <div ref={introRef} className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,18,34,0.7),rgba(10,18,34,0)_68%)]" />
          <div className="relative max-w-2xl">
            <div className="mx-auto mb-4 flex justify-center gap-1.5" aria-hidden="true">
              {["#4285F4", "#EA4335", "#FBBC05", "#34A853"].map((c) => (
                <span key={c} className="h-2 w-2 rounded-full" style={{ background: c }} />
              ))}
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#f1dca4]">GGSC · UEM Kolkata</p>
            <h2 className="mt-3 text-[clamp(2.2rem,7vw,5rem)] uppercase leading-[1.02] tracking-wide text-[#FCFBF9]">Welcome to the GGSC House</h2>
            <div className="mx-auto my-5 h-px w-24 bg-[#c9a24a]" />
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#FCFBF9]/85 sm:text-base">
              {EVENTS.length} rooms, one event in each. {GUIDE} will walk you through them — scroll to explore or move your cursor to look around.
            </p>
            <div className="mt-7 flex flex-col items-center gap-3">
              <p className="animate-pulse font-mono text-[10px] uppercase tracking-[0.3em] text-[#f1dca4]/85">Scroll ↓</p>
              <button
                type="button"
                onClick={skipAllEvents}
                className="pointer-events-auto cursor-pointer rounded-full border border-[#c9a24a]/50 bg-[#0a1222]/80 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#f1dca4] backdrop-blur-md transition-colors hover:bg-[#FCFBF9] hover:text-[#0a1222]"
              >
                Skip All Events ↓
              </button>
            </div>
          </div>
        </div>

        {!ready && near && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center pb-10">
            <p className="animate-pulse font-mono text-[11px] uppercase tracking-[0.24em] text-[#f1dca4]">Opening the house…</p>
          </div>
        )}

        {/* Top-left Room chip */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex max-w-[46%] items-center gap-2 rounded-full border border-[#c9a24a]/45 bg-[#0a1222]/85 px-3 py-1.5 backdrop-blur-md sm:left-5 sm:top-5 sm:max-w-[52%]">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: room >= 0 ? accent : "#c9a24a" }} />
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-[#f1dca4]">
            {room < 0 ? "The Foyer" : ev ? `Room ${String(room + 1).padStart(2, "0")} · ${ev.title}` : "The Archive"}
          </span>
        </div>

        {/* Top-right Skip All Events & Archive controls (cleared cleanly left of navbar trigger) */}
        <div className="absolute right-14 top-3 z-30 flex items-center gap-2 sm:right-20 sm:top-5">
          <button
            type="button"
            onClick={skipAllEvents}
            className="cursor-pointer rounded-full border border-[#c9a24a]/55 bg-[#0a1222]/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f1dca4] backdrop-blur-md transition-colors hover:bg-[#FCFBF9] hover:text-[#0a1222]"
          >
            Skip Events ↓
          </button>
          <button
            type="button"
            onClick={onArchive}
            className="hidden sm:inline-flex cursor-pointer rounded-full border border-white/20 bg-[#0a1222]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FCFBF9]/90 backdrop-blur-md transition-colors hover:bg-[#c9a24a] hover:text-[#0a1222]"
          >
            Archive grid
          </button>
        </div>

        {/* Guide speech bubble: crisp, readable on every stop & walk transition */}
        <div
          ref={bubbleRef}
          data-dock="head"
          className="group pointer-events-none absolute left-0 top-0 z-30 w-[min(340px,calc(100vw-20px))] opacity-0 transition-opacity duration-200 will-change-transform md:w-[370px] lg:w-[420px]"
          style={{ ["--tail" as string]: "0px" }}
        >
          <div className="relative rounded-2xl border border-[#c9a24a]/70 bg-[#FAF8F5] px-3.5 py-2.5 text-[#0a1623] shadow-[0_14px_34px_rgba(0,0,0,0.34)] sm:px-4 sm:py-3">
            <span
              className="hidden group-data-[dock=bottom]:block absolute -top-[7px] h-3.5 w-3.5 rotate-45 border-l border-t border-[#c9a24a]/70 bg-[#FAF8F5]"
              style={{ left: "calc(50% + var(--tail) - 7px)" }}
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-2xl" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8a6a1f]">{GUIDE}</p>
              {ev && (meta.id === "poster" || meta.id === "photos") ? (
                <button
                  type="button"
                  onClick={() =>
                    setInspected(
                      meta.id === "photos" && EVENTS[room].moments.length > 0
                        ? { kind: "photo", room, index: 0 }
                        : { kind: "poster", index: EVENTS[room].index }
                    )
                  }
                  className="pointer-events-auto cursor-pointer rounded-full bg-[#0a1623] px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#8a6a1f]"
                >
                  {meta.id === "photos" ? "Zoom Photos ↗" : "Zoom Poster ↗"}
                </button>
              ) : (
                ev && (
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#213960]/65">
                    Click frames to zoom
                  </span>
                )
              )}
            </div>
            <p aria-live="polite" className="mt-1 text-[12.5px] leading-[1.42] text-[#0a1623] sm:text-[13.5px] sm:leading-[1.48] md:text-[15px]">
              {say}
            </p>
            <span
              className="group-data-[dock=bottom]:hidden absolute -bottom-[7px] h-3.5 w-3.5 rotate-45 border-b border-r border-[#c9a24a]/70 bg-[#FAF8F5]"
              style={{ left: "calc(50% + var(--tail) - 7px)" }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Creative In-Room Exhibition Dossier Panel when a Poster or Photo is clicked */}
        {inspected && inspected.kind !== "terminal" && (
          <aside
            aria-label="Exhibit details"
            className="absolute inset-x-3 bottom-3 z-40 max-h-[44svh] overflow-y-auto rounded-2xl border border-[#c9a24a]/80 bg-[#FAF8F5] p-4 text-[#0a1623] shadow-[0_24px_60px_rgba(0,0,0,0.48)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-16 sm:max-h-none sm:w-[400px] sm:p-6 lg:w-[440px]"
          >
            <div className="h-[3px] w-16 rounded-full mb-3" style={{ background: inspectedAccent }} />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8a6a1f]">
                  {inspected.kind === "poster"
                    ? `${inspectedEvent?.code ?? "Poster"} · Featured Plaque`
                    : `Frame ${String(inspected.index + 1).padStart(2, "0")} / ${String(inspectedMoments.length).padStart(2, "0")}`}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl uppercase tracking-wide text-[#0a1623]">
                  {inspectedEvent ? inspectedEvent.title : "GGSC Community"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspected(null)}
                className="shrink-0 cursor-pointer rounded-full border border-[#0a1623]/20 bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#0a1623] transition-colors hover:bg-[#0a1623] hover:text-[#FAF8F5]"
              >
                ← Back
              </button>
            </div>

            {inspectedEvent && (
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#213960]/70">
                {inspectedEvent.date} · {inspectedEvent.venue}
              </p>
            )}

            <div className="my-4 h-px w-full bg-[#c9a24a]/35" />

            {inspected.kind === "photo" && inspectedMoment && (
              <div className="mb-4 rounded-xl border border-[#213960]/12 bg-[#f5f2eb] p-3.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8a6a1f]">Captured Moment</p>
                <p className="mt-1 text-base font-medium text-[#0a1623]">{inspectedMoment.title}</p>
              </div>
            )}

            {!inspectedEvent && inspected.kind === "photo" && (
              <p className="text-xs sm:text-sm leading-relaxed text-[#0a1623]/80">
                Captured on stage with our UEM Kolkata leads, speakers, and student builders — wrapping up six chapters of workshops, quests, game nights, and design.
              </p>
            )}

            {inspectedEvent && (
              <>
                <p className="italic text-sm sm:text-base text-[#213960] mb-2.5">{inspectedEvent.tagline}</p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#0a1623]/80">{inspectedEvent.desc}</p>

                {inspectedEvent.highlights.length > 0 && (
                  <div className="mt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8a6a1f] mb-2">Curatorial Notes</p>
                    <ul className="space-y-1.5">
                      {inspectedEvent.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#0a1623]/85">
                          <span className="font-mono text-[10px] text-[#8a6a1f] mt-0.5">{String(idx + 1).padStart(2, "0")}</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {/* Live in-room frame switcher panning the 3D camera directly along the wall */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#c9a24a]/30 pt-4">
              {inspected.kind === "poster" && inspectedMoments.length > 0 && inspectedRoomIndex >= 0 && (
                <button
                  type="button"
                  onClick={() => setInspected({ kind: "photo", room: inspectedRoomIndex, index: 0 })}
                  className="cursor-pointer rounded-full bg-[#0a1623] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FAF8F5] transition-colors hover:bg-[#8a6a1f]"
                >
                  Pan to Room Photos →
                </button>
              )}

              {inspected.kind === "photo" && inspectedMoments.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setInspected({
                        kind: "photo",
                        room: inspected.room,
                        index: (inspected.index - 1 + inspectedMoments.length) % inspectedMoments.length,
                      })
                    }
                    className="cursor-pointer rounded-full border border-[#0a1623]/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0a1623] hover:bg-[#0a1623] hover:text-[#FAF8F5]"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInspected({
                        kind: "photo",
                        room: inspected.room,
                        index: (inspected.index + 1) % inspectedMoments.length,
                      })
                    }
                    className="cursor-pointer rounded-full border border-[#0a1623]/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#0a1623] hover:bg-[#0a1623] hover:text-[#FAF8F5]"
                  >
                    Next →
                  </button>
                </>
              )}

              {inspected.kind === "photo" && inspectedEx && inspectedEx.event && (
                <button
                  type="button"
                  onClick={() => setInspected({ kind: "poster", index: inspectedEx.index })}
                  className="cursor-pointer rounded-full border border-[#c9a24a]/60 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8a6a1f] hover:bg-[#c9a24a] hover:text-[#0a1623]"
                >
                  View Poster
                </button>
              )}
            </div>
          </aside>
        )}

        {/* Closing */}
        <div
          className={`absolute inset-x-0 bottom-6 z-30 flex flex-wrap justify-center gap-3 px-4 transition-opacity duration-700 ${
            atEnd && !inspected ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={onArchive}
            className="cursor-pointer rounded-full bg-[#FCFBF9] px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#0a1222] shadow-lg transition-colors hover:bg-[#c9a24a]"
          >
            Open the photo archive
          </button>
          <button
            type="button"
            onClick={() => scrollToY(0, true)}
            className="cursor-pointer rounded-full border border-[#FCFBF9]/50 bg-[#0a1222]/70 px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#FCFBF9] backdrop-blur-md transition-colors hover:bg-[#FCFBF9] hover:text-[#0a1222]"
          >
            Tour again
          </button>
        </div>

        {/* Progress through the house */}
        {!inspected && (
          <div className="absolute right-3 top-1/2 z-30 h-[38svh] -translate-y-1/2 sm:right-5" aria-label="Tour progress">
            <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-white/25" />
            <div ref={progressRef} className="absolute left-1/2 top-0 h-full w-px origin-top -translate-x-1/2 scale-y-0 bg-[#c9a24a]" />
            {Array.from({ length: ROOM_COUNT }, (_, i) => {
              const top = ((ROOM_START[i] ?? 0) / TOTAL_LEN) * 100;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={i === LAST_ROOM ? "Closing hall" : `Room ${i + 1}: ${EVENTS[i].event!.title}`}
                  onClick={() => scrollToY(ROOM_START[i] ?? 0, true)}
                  className="group absolute left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer p-2"
                  style={{ top: `${top}%` }}
                >
                  <span
                    className="block rounded-full border border-[#0a1222] transition-all"
                    style={{ width: room === i ? 11 : 7, height: room === i ? 11 : 7, background: colors[i] ?? "#c9a24a", opacity: room === i ? 1 : 0.7 }}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
