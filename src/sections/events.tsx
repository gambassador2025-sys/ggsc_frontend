import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import ArchiveGrid from "../components/events/ArchiveGrid";
import ExhibitLightbox, { type LightboxItem } from "../components/events/ExhibitLightbox";
import MuseumErrorBoundary from "../components/events/MuseumErrorBoundary";
import type { MuseumControls, MuseumPhase } from "../components/events/MuseumCanvas";
import {
  ALL_MOMENTS,
  MUSEUM_EXHIBITS,
  type MuseumExhibit,
  type MuseumMoment,
} from "../components/events/museumExhibits";

const MuseumCanvas = lazy(() => import("../components/events/MuseumCanvas"));

const ARCHIVE_INDEX = MUSEUM_EXHIBITS.length - 1;
const POSTER_COUNT = MUSEUM_EXHIBITS.filter((e) => e.event).length;

interface LightboxState {
  items: LightboxItem[];
  index: number;
  heading: string;
}

const posterItem = (ex: MuseumExhibit): LightboxItem => ({
  src: ex.event!.poster,
  title: ex.event!.title,
  caption: `${ex.event!.date} · ${ex.event!.venue}`,
});

const momentItems = (moments: MuseumMoment[]): LightboxItem[] =>
  moments.map((m) => ({ src: m.src, title: m.title }));

function prefersLite() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2)
  );
}

interface ExhibitCardProps {
  exhibit: MuseumExhibit;
  visible: boolean;
  onPrev: () => void;
  onNext: () => void;
  onPoster: () => void;
  onMoment: (index: number) => void;
  onArchive: () => void;
}

function ExhibitCard({ exhibit, visible, onPrev, onNext, onPoster, onMoment, onArchive }: ExhibitCardProps) {
  const [open, setOpen] = useState(false);
  const ev = exhibit.event;
  const accent = ev?.accentColor ?? "#c9a24a";
  const counter = `${String(exhibit.index + 1).padStart(2, "0")} / ${String(MUSEUM_EXHIBITS.length).padStart(2, "0")}`;

  return (
    <div
      className={`pointer-events-none absolute z-20 inset-x-2 bottom-2 md:inset-x-auto md:bottom-auto md:top-5 md:right-5 md:w-[340px] lg:w-[360px] transition-all duration-500 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
      }`}
    >
      <div
        key={exhibit.id}
        className={`relative rounded-[18px] bg-[#0a1222]/80 backdrop-blur-xl border border-[#c9a24a]/35 shadow-[0_20px_50px_rgba(0,0,0,0.45)] text-[#FCFBF9] overflow-hidden animate-[hudIn_0.45s_ease-out] ${
          visible ? "pointer-events-auto" : ""
        }`}
      >
        <div className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />

        <div className="px-4 pt-3 pb-3.5 md:max-h-[calc(min(84svh,760px)-6.5rem)] md:overflow-y-auto modal-custom-scrollbar">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: accent }}>
              {ev ? ev.code : "ARCHIVE // TERMINAL"}
            </p>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#c9a24a]">{counter}</p>
          </div>

          <h3 className="text-2xl sm:text-[28px] uppercase tracking-wide leading-tight mt-1">
            {ev ? ev.title : "Photo Archive"}
          </h3>

          {ev ? (
            <>
              <p className="mt-1 text-xs text-[#E6EDF7]/80">
                {ev.date} · {ev.venue}
              </p>
              <p className="mt-1.5 text-[13px] italic text-[#f1dca4] leading-snug">{ev.tagline}</p>

              <div className={`${open ? "block" : "hidden"} md:block`}>
                <p className="mt-2.5 text-[13px] text-[#E6EDF7]/90 leading-relaxed">{ev.desc}</p>
                <ul className="mt-2.5 space-y-1">
                  {ev.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-xs text-[#E6EDF7]/85 leading-snug">
                      <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-[1px]" style={{ background: accent }} />
                      {h}
                    </li>
                  ))}
                </ul>
                {ev.techBadges && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {ev.techBadges.map((b) => (
                      <span
                        key={b}
                        className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/20 text-[#E6EDF7]/85"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                )}
                {exhibit.moments.length > 0 && (
                  <div className="mt-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a24a] mb-1.5">
                      Moments · {exhibit.moments.length}
                    </p>
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {exhibit.moments.map((m, i) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onMoment(i)}
                          aria-label={`Open photo: ${m.title}`}
                          className="h-12 w-12 shrink-0 rounded-lg overflow-hidden border border-white/20 hover:border-[#c9a24a] cursor-pointer"
                        >
                          <img src={m.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className={`${open ? "block" : "hidden"} md:block`}>
              <p className="mt-2 text-[13px] text-[#E6EDF7]/90 leading-relaxed">
                {POSTER_COUNT} event exhibits and {ALL_MOMENTS.length} photos from GGSC UEM Kolkata, in one grid.
              </p>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {ev ? (
              <button
                type="button"
                onClick={onPoster}
                className="px-3.5 py-1.5 rounded-full bg-[#FCFBF9] hover:bg-[#c9a24a] text-[#0a1222] text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                View poster
              </button>
            ) : (
              <button
                type="button"
                onClick={onArchive}
                className="px-3.5 py-1.5 rounded-full bg-[#FCFBF9] hover:bg-[#c9a24a] text-[#0a1222] text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Open archive grid
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="md:hidden px-3 py-1.5 rounded-full border border-white/25 text-[11px] uppercase tracking-[0.14em] cursor-pointer"
            >
              {open ? "Less" : "Details"}
            </button>
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous exhibit"
                className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                ←
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next exhibit"
                className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  const stageRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<MuseumControls | null>(null);
  const introSeen = useRef(false);

  const [mode, setMode] = useState<"3d" | "grid">(() => (prefersLite() ? "grid" : "3d"));
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<MuseumPhase>("loading");
  const [caption, setCaption] = useState("");
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const activeRef = useRef(0);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // Mount the 3D canvas only when the stage is close to the viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || mode !== "3d") return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  const handlePhase = useCallback((next: MuseumPhase, text: string) => {
    if (next === "hall") introSeen.current = true;
    setPhase(next);
    setCaption(text);
  }, []);

  const fallToGrid = useCallback(() => setMode("grid"), []);

  const select = useCallback((index: number) => {
    controlsRef.current?.skipIntro();
    setActive(index);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => select((activeRef.current + dir + MUSEUM_EXHIBITS.length) % MUSEUM_EXHIBITS.length),
    [select]
  );

  const openPoster = useCallback((index: number) => {
    setLightbox({ items: [posterItem(MUSEUM_EXHIBITS[index])], index: 0, heading: MUSEUM_EXHIBITS[index].event!.code });
  }, []);

  const openMoments = useCallback((title: string, moments: MuseumMoment[], index: number) => {
    setLightbox({ items: momentItems(moments), index, heading: `${title} · Moments` });
  }, []);

  // Clicking a frame in 3D: first click focuses it, clicking the focused poster opens it
  const handleSceneSelect = useCallback(
    (index: number) => {
      if (index === activeRef.current) {
        if (index === ARCHIVE_INDEX) setMode("grid");
        else openPoster(index);
      } else {
        select(index);
      }
    },
    [openPoster, select]
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const current = MUSEUM_EXHIBITS[active];
  const inHall = phase === "hall";
  const inIntro = phase === "intro" || phase === "curtain";

  return (
    <section id="events" className="relative w-full bg-beige text-royal-dark py-16 sm:py-24 px-3 sm:px-8">
      <div className="max-w-6xl mx-auto text-center mb-8 sm:mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-royal/70 mb-2">
          Events · UEM Kolkata
        </p>
        <h2 className="text-4xl sm:text-6xl uppercase tracking-wider">The GGSC Museum</h2>
        <p className="mt-3 text-sm sm:text-base text-royal-dark/75 max-w-xl mx-auto">
          Walk the hall with our brass guide. Tap a poster or pick an exhibit to see what happened.
        </p>

        <div
          className="mt-5 inline-flex p-1 rounded-full bg-[#0a1222] border border-[#c9a24a]/40 text-[11px] uppercase tracking-[0.16em]"
          role="group"
          aria-label="Events view"
        >
          {(["3d", "grid"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                mode === m ? "bg-[#FCFBF9] text-[#0a1222]" : "text-[#FCFBF9]/75 hover:text-white"
              }`}
            >
              {m === "3d" ? "3D Museum" : "Archive Grid"}
            </button>
          ))}
        </div>
      </div>

      {mode === "3d" ? (
        <div className="max-w-6xl mx-auto">
          <div
            ref={stageRef}
            tabIndex={0}
            onKeyDown={onKey}
            aria-label="3D museum of GGSC events"
            className="relative h-[min(84svh,760px)] min-h-[500px] w-full overflow-hidden rounded-[22px] sm:rounded-[28px] bg-[#0a1222] border border-[#c9a24a]/45 shadow-[0_24px_60px_rgba(10,18,34,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[#c9a24a]"
          >
            {near && (
              <MuseumErrorBoundary onError={fallToGrid}>
                <Suspense fallback={null}>
                  <MuseumCanvas
                    activeIndex={active}
                    introSeen={introSeen.current}
                    onSelect={handleSceneSelect}
                    onPhase={handlePhase}
                    onError={fallToGrid}
                    controlsRef={controlsRef}
                  />
                </Suspense>
              </MuseumErrorBoundary>
            )}

            {/* Status chip */}
            <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0a1222]/80 backdrop-blur-md border border-[#c9a24a]/40">
              <span className="flex gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC05]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f1dca4]">
                {inHall ? "Exhibition Hall" : phase === "loading" ? "Opening…" : "Foyer"}
              </span>
            </div>

            {/* Intro skip / replay */}
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30">
              {inIntro && phase === "intro" && (
                <button
                  type="button"
                  onClick={() => controlsRef.current?.skipIntro()}
                  className="px-3.5 py-1.5 rounded-full bg-[#0a1222]/80 backdrop-blur-md border border-white/25 text-[#FCFBF9] font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-[#c9a24a] hover:text-[#0a1222] transition-colors cursor-pointer"
                >
                  Skip intro ›
                </button>
              )}
            </div>

            {/* Intro caption */}
            {phase === "intro" && caption && (
              <div className="pointer-events-none absolute bottom-6 inset-x-0 z-20 flex justify-center px-4">
                <p
                  key={caption}
                  className="px-5 py-2 rounded-full bg-[#0a1222]/75 backdrop-blur-md border border-[#c9a24a]/35 text-[#FCFBF9] text-sm sm:text-base tracking-wide animate-[hudIn_0.5s_ease-out]"
                >
                  {caption}
                </p>
              </div>
            )}

            {phase === "loading" && near && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#f1dca4] animate-pulse">
                  Opening the museum…
                </p>
              </div>
            )}

            <ExhibitCard
              exhibit={current}
              visible={inHall}
              onPrev={() => step(-1)}
              onNext={() => step(1)}
              onPoster={() => openPoster(active)}
              onMoment={(i) => openMoments(current.event?.title ?? "GGSC", current.moments, i)}
              onArchive={() => setMode("grid")}
            />

            {inHall && (
              <button
                type="button"
                onClick={() => controlsRef.current?.replayIntro()}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 px-3 py-1.5 rounded-full bg-[#0a1222]/70 backdrop-blur-md border border-white/20 text-[#FCFBF9]/85 font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-[#c9a24a] hover:text-[#0a1222] transition-colors cursor-pointer md:top-auto md:right-auto md:bottom-4 md:left-4"
              >
                ↻ Replay intro
              </button>
            )}
          </div>

          {/* Exhibit pills */}
          <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:justify-center">
            {MUSEUM_EXHIBITS.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => select(ex.index)}
                aria-pressed={active === ex.index}
                className={`shrink-0 px-3.5 py-1.5 rounded-full border text-[11px] sm:text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  active === ex.index
                    ? "bg-[#0a1222] text-[#FCFBF9] border-[#c9a24a]"
                    : "bg-transparent text-royal-dark/80 border-royal/25 hover:border-royal/60"
                }`}
              >
                <span className="font-mono mr-1.5 opacity-70">{String(ex.index + 1).padStart(2, "0")}</span>
                {ex.event ? ex.event.title : "Archive"}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ArchiveGrid
          onOpenPoster={openPoster}
          onOpenMoments={openMoments}
          onVisit={(i) => {
            setActive(i);
            setMode("3d");
          }}
        />
      )}

      {lightbox && (
        <ExhibitLightbox
          items={lightbox.items}
          index={lightbox.index}
          heading={lightbox.heading}
          onIndex={(i) => setLightbox((s) => (s ? { ...s, index: i } : s))}
          onClose={() => setLightbox(null)}
        />
      )}
    </section>
  );
}
