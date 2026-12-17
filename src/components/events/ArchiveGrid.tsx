import { COMMUNITY_MOMENT, MUSEUM_EXHIBITS, type MuseumMoment } from "./museumExhibits";

interface ArchiveGridProps {
  onOpenPoster: (index: number) => void;
  onOpenMoments: (title: string, moments: MuseumMoment[], index: number) => void;
  onVisit?: (index: number) => void;
}

export default function ArchiveGrid({ onOpenPoster, onOpenMoments, onVisit }: ArchiveGridProps) {
  const posters = MUSEUM_EXHIBITS.filter((e) => e.event);
  const withPhotos = posters.filter((e) => e.moments.length > 0);

  return (
    <div className="max-w-6xl mx-auto">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-royal/70 mb-3">Event posters</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
        {posters.map((ex) => {
          const ev = ex.event!;
          return (
            <article
              key={ex.id}
              className="group rounded-2xl overflow-hidden bg-[#0f1b33] border border-[#c9a24a]/35 shadow-md text-[#FCFBF9]"
            >
              <button
                type="button"
                onClick={() => onOpenPoster(ex.index)}
                aria-label={`View ${ev.title} poster`}
                className="block w-full aspect-[4/5] overflow-hidden bg-[#070d1a] cursor-pointer"
              >
                <img
                  src={ev.poster}
                  alt={`${ev.title} poster`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </button>
              <div className="p-3 sm:p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: ev.accentColor }}>
                  {ev.code}
                </p>
                <h3 className="text-base sm:text-xl uppercase tracking-wide mt-0.5">{ev.title}</h3>
                <p className="text-[11px] sm:text-xs text-[#E6EDF7]/75 mt-1">
                  {ev.date} · {ev.venue}
                </p>
                {onVisit && (
                  <button
                    type="button"
                    onClick={() => onVisit(ex.index)}
                    className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#c9a24a] hover:text-white cursor-pointer"
                  >
                    Visit in museum →
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 space-y-8">
        {withPhotos.map((ex) => (
          <div key={ex.id}>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-royal/70 mb-3">
              {ex.event!.title} · {ex.moments.length} photos
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
              {ex.moments.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenMoments(ex.event!.title, ex.moments, i)}
                  aria-label={`${ex.event!.title}: ${m.title}`}
                  className="aspect-square rounded-xl overflow-hidden bg-[#0f1b33] border border-royal/15 cursor-pointer"
                >
                  <img src={m.src} alt={m.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ))}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-royal/70 mb-3">GGSC community</p>
          <button
            type="button"
            onClick={() => onOpenMoments("GGSC community", [COMMUNITY_MOMENT], 0)}
            aria-label={COMMUNITY_MOMENT.title}
            className="block w-full sm:w-1/2 lg:w-1/3 aspect-[4/3] rounded-xl overflow-hidden bg-[#0f1b33] border border-royal/15 cursor-pointer"
          >
            <img
              src={COMMUNITY_MOMENT.src}
              alt={COMMUNITY_MOMENT.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
