import { useCallback, useState } from "react";
import ArchiveGrid from "../components/events/ArchiveGrid";
import ExhibitLightbox, { type LightboxItem } from "../components/events/ExhibitLightbox";
import GuideTour from "../components/events/GuideTour";
import { MUSEUM_EXHIBITS, type MuseumExhibit, type MuseumMoment } from "../components/events/museumExhibits";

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

const momentItems = (moments: MuseumMoment[]): LightboxItem[] => moments.map((m) => ({ src: m.src, title: m.title }));

function prefersLite() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2)
  );
}

export default function Events() {
  const [mode, setMode] = useState<"3d" | "grid">(() => (prefersLite() ? "grid" : "3d"));
  // Bumped when the archive grid sends you to a room, so the tour restarts there
  const [tour, setTour] = useState({ key: 0, room: 0 });
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const openPoster = useCallback((index: number) => {
    setLightbox({ items: [posterItem(MUSEUM_EXHIBITS[index])], index: 0, heading: MUSEUM_EXHIBITS[index].event!.code });
  }, []);

  const openMoments = useCallback((title: string, moments: MuseumMoment[], index: number) => {
    setLightbox({ items: momentItems(moments), index, heading: `${title} · Moments` });
  }, []);

  const toGrid = useCallback(() => {
    setMode("grid");
    // the pinned tour is much taller than the grid, so bring the section back into view
    requestAnimationFrame(() => document.getElementById("events")?.scrollIntoView());
  }, []);

  return (
    <section id="events" className={mode === "3d" ? "relative w-full bg-[#0a1222]" : "relative w-full bg-beige px-3 py-16 text-royal-dark sm:px-8 sm:py-24"}>
      {mode === "grid" && (
      <div className="mx-auto mb-8 max-w-6xl text-center sm:mb-10">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.26em] text-royal/70">Events · UEM Kolkata</p>
        <h2 className="text-4xl uppercase tracking-wider sm:text-6xl">The GGSC Museum</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-royal-dark/75 sm:text-base">
          Every room is one of our events. Follow our guide from door to door, hear the story, and see the poster on the wall.
        </p>
        <button
          type="button"
          onClick={() => setMode("3d")}
          className="mt-5 cursor-pointer rounded-full bg-[#0a1222] px-5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#FCFBF9] transition-colors hover:bg-[#8a6a1f]"
        >
          Take the house tour
        </button>
      </div>
      )}

      {mode === "3d" ? (
        <GuideTour key={tour.key} initialRoom={tour.room} onArchive={toGrid} onError={toGrid} />
      ) : (
        <ArchiveGrid
          onOpenPoster={openPoster}
          onOpenMoments={openMoments}
          onVisit={(i) => {
            setTour((t) => ({ key: t.key + 1, room: i }));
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
