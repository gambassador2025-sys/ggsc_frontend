import { useCallback, useState } from "react";
import ArchiveGrid from "../components/events/ArchiveGrid";
import ExhibitLightbox, { type LightboxItem } from "../components/events/ExhibitLightbox";
import HomeTour from "../components/events/HomeTour";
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

export default function Events() {
  const [mode, setMode] = useState<"tour" | "grid">("tour");
  // Bumped when the archive grid sends you to a room, so the tour restarts there
  const [tour, setTour] = useState({ key: 0, room: 0 });
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const openPoster = useCallback((index: number) => {
    setLightbox({ items: [posterItem(MUSEUM_EXHIBITS[index])], index: 0, heading: MUSEUM_EXHIBITS[index].event!.code });
  }, []);

  const openMoments = useCallback((title: string, moments: MuseumMoment[], index: number) => {
    setLightbox({ items: momentItems(moments), index, heading: `${title} · Moments` });
  }, []);

  const openArchive = useCallback(() => setMode("grid"), []);

  return (
    <section id="events" className="relative w-full bg-beige px-3 py-16 text-royal-dark sm:px-8 sm:py-24">
      <div className="mx-auto mb-8 max-w-6xl text-center sm:mb-10">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.26em] text-royal/70">Events · UEM Kolkata</p>
        <h2 className="text-4xl uppercase tracking-wider sm:text-6xl">Come inside, we'll show you around</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-royal-dark/75 sm:text-base">
          Every room is one of our events. Follow our guide from door to door, hear the story, and see the poster on the wall.
        </p>

        <div
          className="mt-5 inline-flex rounded-full border border-[#c9a24a]/40 bg-[#0a1222] p-1 text-[11px] uppercase tracking-[0.16em]"
          role="group"
          aria-label="Events view"
        >
          {(["tour", "grid"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-full px-4 py-1.5 transition-colors ${
                mode === m ? "bg-[#FCFBF9] text-[#0a1222]" : "text-[#FCFBF9]/75 hover:text-white"
              }`}
            >
              {m === "tour" ? "Home Tour" : "Archive Grid"}
            </button>
          ))}
        </div>
      </div>

      {mode === "tour" ? (
        <HomeTour key={tour.key} initialRoom={tour.room} onPoster={openPoster} onMoment={openMoments} onArchive={openArchive} />
      ) : (
        <ArchiveGrid
          onOpenPoster={openPoster}
          onOpenMoments={openMoments}
          onVisit={(i) => {
            // room 0 is the entrance, so event i lives in room i + 1
            setTour((t) => ({ key: t.key + 1, room: i + 1 }));
            setMode("tour");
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
