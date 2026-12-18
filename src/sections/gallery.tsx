import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { COMMUNITY_MOMENT, EVENT_MOMENTS, type MuseumMoment } from "../components/events/museumExhibits";

type EventFilter = "all" | "cydropreneur" | "chamber-of-secrets" | "game-night" | "mysticanvas";

interface GalleryPhoto extends MuseumMoment {
  eventKey: Exclude<EventFilter, "all">;
  eventLabel: string;
}

type GridCell =
  | { kind: "omit"; key: string }
  | { kind: "empty"; key: string; flowOrder: number }
  | { kind: "photo"; key: string; item: GalleryPhoto; flowOrder: number };

const FILTER_OPTIONS: Array<{ id: EventFilter; label: string }> = [
  { id: "all", label: "All Events" },
  { id: "cydropreneur", label: "Cydropreneur" },
  { id: "chamber-of-secrets", label: "Chamber of Secrets" },
  { id: "game-night", label: "Game Night" },
  { id: "mysticanvas", label: "MystiCanvas" },
];

const ALL_PHOTOS: GalleryPhoto[] = [
  ...EVENT_MOMENTS.cydropreneur.map((m) => ({ ...m, eventKey: "cydropreneur" as const, eventLabel: "Cydropreneur" })),
  ...EVENT_MOMENTS["chamber-of-secrets"].map((m) => ({
    ...m,
    eventKey: "chamber-of-secrets" as const,
    eventLabel: "Chamber of Secrets",
  })),
  ...EVENT_MOMENTS["game-night"].map((m) => ({ ...m, eventKey: "game-night" as const, eventLabel: "Game Night" })),
  ...EVENT_MOMENTS.mysticanvas.map((m) => ({ ...m, eventKey: "mysticanvas" as const, eventLabel: "MystiCanvas" })),
  { ...COMMUNITY_MOMENT, eventKey: "cydropreneur", eventLabel: "GGSC Community" },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getPool(filter: EventFilter): GalleryPhoto[] {
  return filter === "all" ? ALL_PHOTOS : ALL_PHOTOS.filter((p) => p.eventKey === filter);
}

function getColumnCount(photoCount: number, isMobile: boolean): number {
  if (isMobile) return photoCount <= 4 ? 2 : 3;
  if (photoCount <= 4) return 3;
  if (photoCount <= 8) return 4;
  return 6;
}

function getGridMaxWidthClass(cols: number): string {
  if (cols <= 2) return "max-w-[360px]";
  if (cols === 3) return "max-w-[540px]";
  if (cols === 4) return "max-w-[740px]";
  return "max-w-6xl";
}

// Builds a fresh randomized sparse mosaic (omitted cutouts, empty bordered squares, and photos)
function buildSparseGrid(photos: GalleryPhoto[], cols: number): GridCell[] {
  const shuffled = shuffle(photos);
  const isSmall = shuffled.length <= 8;
  const extraSpaces = isSmall ? 2 : Math.ceil(shuffled.length * 0.22);
  const targetSlots = isSmall ? shuffled.length + extraSpaces : Math.max(shuffled.length + extraSpaces, cols * 3);
  const rows = Math.ceil(targetSlots / cols);
  const total = rows * cols;
  const mask: Array<"omit" | "empty" | "photo"> = new Array(total).fill("empty");

  // Keep sparse cutouts subtle (max 1 per row edge) so photos stay cohesive without large gaps
  if (isSmall) {
    const excess = total - shuffled.length;
    if (excess >= 2 && Math.random() < 0.65) {
      const corner = Math.random() < 0.5 ? 0 : cols - 1;
      mask[corner] = "omit";
    }
  } else {
    for (let r = 0; r < rows; r++) {
      const leftCut = Math.random() < 0.45 ? 1 : 0;
      const rightCut = Math.random() < 0.45 ? 1 : 0;
      for (let c = 0; c < leftCut; c++) mask[r * cols + c] = "omit";
      for (let c = cols - rightCut; c < cols; c++) mask[r * cols + c] = "omit";
    }
  }

  let activeIndices = mask.map((v, i) => (v !== "omit" ? i : -1)).filter((i) => i >= 0);
  const minActive = shuffled.length + (isSmall ? 1 : Math.max(2, Math.floor(shuffled.length * 0.12)));
  while (activeIndices.length < minActive) {
    const omitted = mask.map((v, i) => (v === "omit" ? i : -1)).filter((i) => i >= 0);
    if (!omitted.length) break;
    const pick = omitted[Math.floor(Math.random() * omitted.length)];
    mask[pick] = "empty";
    activeIndices = mask.map((v, i) => (v !== "omit" ? i : -1)).filter((i) => i >= 0);
  }

  const chosenPhotoIndices = new Set(shuffle(activeIndices).slice(0, shuffled.length));
  const photoQueue = shuffled.slice();
  const cells: GridCell[] = [];
  let flowCounter = 0;

  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === "omit") {
      cells.push({ kind: "omit", key: `omit-${i}` });
    } else if (chosenPhotoIndices.has(i) && photoQueue.length > 0) {
      const item = photoQueue.shift()!;
      cells.push({ kind: "photo", key: `photo-${item.id}-${i}`, item, flowOrder: flowCounter++ });
    } else {
      cells.push({ kind: "empty", key: `empty-${i}`, flowOrder: flowCounter++ });
    }
  }
  return cells;
}

// 9 photos arranged as 1 - 2 - 3 - 2 - 1 staggered diamond columns with tight, gentle scatter offsets
const DIAMOND_SCATTER = [
  { dx: -115, dy: -20, rot: -7 },
  { dx: -80, dy: -75, rot: -5 },
  { dx: -70, dy: 75, rot: 6 },
  { dx: -10, dy: -95, rot: -3 },
  { dx: 8, dy: 0, rot: 2 },
  { dx: 15, dy: 95, rot: -4 },
  { dx: 75, dy: -70, rot: 5 },
  { dx: 85, dy: 70, rot: -6 },
  { dx: 118, dy: 16, rot: 7 },
];

export default function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const startedRef = useRef(false);
  const reduceMotion = !!useReducedMotion();

  const [filter, setFilter] = useState<EventFilter>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "diamond" | "scatter" | "grid">(() => (reduceMotion ? "grid" : "idle"));
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 640 : false));
  const [introPhotos] = useState<GalleryPhoto[]>(() => shuffle(ALL_PHOTOS).slice(0, 9));
  const [cells, setCells] = useState<GridCell[]>(() => {
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    return buildSparseGrid(ALL_PHOTOS, getColumnCount(ALL_PHOTOS.length, mobile));
  });
  const [gridKey, setGridKey] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activePool = getPool(filter);
  const cols = getColumnCount(activePool.length, isMobile);

  // Sync mobile/desktop breakpoint and rebuild sparse grid only when breakpoint changes
  useEffect(() => {
    const onResize = () => {
      const nextMobile = window.innerWidth < 640;
      setIsMobile((prev) => {
        if (prev === nextMobile) return prev;
        const pool = getPool(filter);
        setCells(buildSparseGrid(pool, getColumnCount(pool.length, nextMobile)));
        setGridKey((k) => k + 1);
        return nextMobile;
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [filter]);

  // Trigger entrance diamond animation once when #gallery enters viewport
  useEffect(() => {
    if (reduceMotion || startedRef.current) return;
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        io.disconnect();
        setPhase("diamond");
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduceMotion]);

  // Advance diamond -> scatter -> sparse grid with slower, smooth pacing
  useEffect(() => {
    if (phase === "diamond") {
      const t = window.setTimeout(() => setPhase("scatter"), 1900);
      return () => window.clearTimeout(t);
    }
    if (phase === "scatter") {
      const t = window.setTimeout(() => setPhase("grid"), 1100);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  const handleFilterChange = (next: EventFilter) => {
    setFilter(next);
    setFilterOpen(false);
    setLightboxIndex(null);
    const pool = getPool(next);
    setCells(buildSparseGrid(pool, getColumnCount(pool.length, isMobile)));
    setGridKey((k) => k + 1);
    if (phase !== "grid") setPhase("grid");
  };

  const visiblePhotos = cells.filter((c): c is Extract<GridCell, { kind: "photo" }> => c.kind === "photo").map((c) => c.item);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowRight") setLightboxIndex((i) => (i === null ? null : (i + 1) % visiblePhotos.length));
      else if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i === null ? null : (i - 1 + visiblePhotos.length) % visiblePhotos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, visiblePhotos.length]);

  const activeLabel = FILTER_OPTIONS.find((o) => o.id === filter)?.label ?? "All Events";

  const diamondColumns = [
    introPhotos.slice(0, 1),
    introPhotos.slice(1, 3),
    introPhotos.slice(3, 6),
    introPhotos.slice(6, 8),
    introPhotos.slice(8, 9),
  ];

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="relative w-full min-h-screen bg-beige text-royal-dark flex flex-col justify-between items-center px-4 sm:px-8 py-12 overflow-hidden"
    >
      {/* Top Bar: Heading + Top-Right Event Filter */}
      <div className="relative z-20 w-full max-w-6xl flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pt-2 pr-0 sm:pr-12">
        <div className="text-center sm:text-left">
          <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-wider uppercase text-royal-dark">
            Gallery
          </h2>
          <div className="w-24 h-1.5 bg-royal mx-auto sm:mx-0 mt-3 rounded-full" />
        </div>

        {/* Top-Right Corner Event Filter */}
        <div className="relative self-center sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            aria-expanded={filterOpen}
            aria-haspopup="listbox"
            className="cursor-pointer inline-flex items-center gap-2.5 border border-[#0A1623]/25 bg-[#FAF8F5] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#0A1623] transition-colors hover:border-[#0A1623]"
          >
            <span className="text-[#213960]/70">Filter:</span>
            <span className="font-bold">{activeLabel}</span>
            <span aria-hidden="true" className="text-[9px]">{filterOpen ? "▲" : "▼"}</span>
          </button>

          {filterOpen && (
            <ul
              role="listbox"
              aria-label="Filter gallery by event"
              className="absolute right-0 mt-1 w-52 border border-[#0A1623]/25 bg-[#FAF8F5] shadow-lg z-30"
            >
              {FILTER_OPTIONS.map((opt) => {
                const selected = opt.id === filter;
                return (
                  <li key={opt.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleFilterChange(opt.id)}
                      className={`w-full cursor-pointer px-4 py-2.5 text-left font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                        selected ? "bg-[#0A1623] text-[#FAF8F5]" : "text-[#0A1623] hover:bg-[#0A1623]/8"
                      }`}
                    >
                      {opt.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Main Stage: Phase 1 Diamond Scatter -> Phase 2 Center-Aligned Random Sparse Grid */}
      <div className="relative w-full max-w-6xl my-auto py-8 min-h-[480px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {phase !== "grid" ? (
            <motion.div
              key="intro-diamond"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="flex items-center justify-center gap-1.5 sm:gap-2.5"
            >
              {diamondColumns.map((colItems, colIdx) => {
                const baseIdx = [0, 1, 3, 6, 8][colIdx];
                return (
                  <div key={colIdx} className="flex flex-col gap-1.5 sm:gap-2.5">
                    {colItems.map((item, rowIdx) => {
                      const cfg = DIAMOND_SCATTER[baseIdx + rowIdx];
                      const isScattering = phase === "scatter";
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, scale: 0.84, y: 16 }}
                          animate={
                            isScattering
                              ? { opacity: 0, x: cfg.dx, y: cfg.dy, rotate: cfg.rot, scale: 0.82 }
                              : phase === "diamond"
                                ? { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }
                                : { opacity: 0, scale: 0.84, y: 16 }
                          }
                          transition={
                            isScattering
                              ? { duration: 1.05, ease: [0.16, 1, 0.3, 1], delay: (baseIdx + rowIdx) * 0.045 }
                              : { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: (baseIdx + rowIdx) * 0.1 }
                          }
                          className="w-16 h-16 sm:w-28 sm:h-28 md:w-36 md:h-36 overflow-hidden bg-[#14243f] shadow-md"
                        >
                          <img src={item.src} alt={item.title} loading="lazy" decoding="async" className="h-full w-full object-cover" draggable={false} />
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`sparse-grid-${gridKey}`}
              initial={{ opacity: 1 }}
              className={`w-full mx-auto pt-px pl-px grid ${getGridMaxWidthClass(cols)}`}
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, perspective: "1200px" }}
            >
              {cells.map((cell) => {
                if (cell.kind === "omit") {
                  return <div key={cell.key} className="aspect-square pointer-events-none" aria-hidden="true" />;
                }

                if (cell.kind === "empty") {
                  return (
                    <motion.div
                      key={cell.key}
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.55, delay: cell.flowOrder * 0.065, ease: [0.16, 1, 0.3, 1] }}
                      className="aspect-square -ml-px -mt-px border border-[#0A1623]/20 bg-[#FAF8F5]/55"
                      aria-hidden="true"
                    />
                  );
                }

                const photoIdx = visiblePhotos.findIndex((p) => p.id === cell.item.id && p.src === cell.item.src);
                return (
                  <motion.button
                    key={cell.key}
                    type="button"
                    onClick={() => setLightboxIndex(photoIdx >= 0 ? photoIdx : 0)}
                    initial={reduceMotion ? false : { opacity: 0, rotateY: -90, scale: 0.92 }}
                    animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                    transition={{ duration: 0.72, delay: cell.flowOrder * 0.075, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformStyle: "preserve-3d", backfaceVisibility: "hidden" }}
                    className="group relative aspect-square -ml-px -mt-px cursor-pointer overflow-hidden border border-[#0A1623]/25 bg-[#FAF8F5] text-left focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-[#213960]"
                    aria-label={`${cell.item.title} — ${cell.item.eventLabel}`}
                  >
                    <img
                      src={cell.item.src}
                      alt={cell.item.title}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center bg-[#FAF8F5]/90 text-[11px] font-bold text-[#0A1623] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      ↗
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-xs text-royal-dark/60 uppercase tracking-wider z-10">
        Capturing Milestones &amp; Memories · {visiblePhotos.length} Moments
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && visiblePhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1623]/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-2xl border border-white/15 bg-[#FAF8F5] p-4 text-[#0A1623] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#213960]">
                  {visiblePhotos[lightboxIndex].eventLabel} · {lightboxIndex + 1} / {visiblePhotos.length}
                </p>
                <h3 className="text-xl font-extrabold">{visiblePhotos[lightboxIndex].title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="cursor-pointer bg-[#0A1623] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#FAF8F5] hover:bg-[#213960]"
              >
                Close ✕
              </button>
            </div>

            <img
              src={visiblePhotos[lightboxIndex].src}
              alt={visiblePhotos[lightboxIndex].title}
              decoding="async"
              className="max-h-[68vh] w-full bg-[#0A1623]/5 object-contain"
            />

            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setLightboxIndex((i) => (i === null ? 0 : (i - 1 + visiblePhotos.length) % visiblePhotos.length))}
                className="cursor-pointer border border-[#0A1623]/25 px-3 py-1 font-mono text-[10px] uppercase tracking-wider hover:bg-[#0A1623] hover:text-[#FAF8F5]"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((i) => (i === null ? 0 : (i + 1) % visiblePhotos.length))}
                className="cursor-pointer border border-[#0A1623]/25 px-3 py-1 font-mono text-[10px] uppercase tracking-wider hover:bg-[#0A1623] hover:text-[#FAF8F5]"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
