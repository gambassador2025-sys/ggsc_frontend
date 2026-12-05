import { useMemo, useState } from "react";
import ZoomThrough, { type ZoomPhoto } from "../components/gallery/ZoomThrough";
import { ALL_MOMENTS, COMMUNITY_MOMENT } from "../components/events/museumExhibits";

export default function Gallery() {
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // First photo fills the screen at the end (the group on stage); 12 diverse event-wise photos float around it
  const items = useMemo<ZoomPhoto[]>(() => {
    const rest = ALL_MOMENTS.filter((m) => m.id !== COMMUNITY_MOMENT.id);
    const count = window.innerWidth < 640 ? 8 : 12;
    return [COMMUNITY_MOMENT, ...rest.slice(0, count)].map((m) => ({ src: m.src, alt: m.title }));
  }, []);

  if (reduce) {
    return (
      <section id="gallery" className="w-full bg-beige px-4 py-20 text-royal-dark sm:px-8">
        <div className="mx-auto mb-10 max-w-6xl text-center">
          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.26em] text-royal/70">
            Gallery · GGSC UEM Kolkata
          </p>
          <h2 className="text-4xl uppercase tracking-wider sm:text-6xl">Moments worth keeping</h2>
        </div>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ALL_MOMENTS.map((m) => (
            <img
              key={m.id}
              src={m.src}
              alt={m.title}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-xl object-cover"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <div id="gallery" className="bg-[#faf9f6]">
      <ZoomThrough items={items} headline="Moments worth keeping" length={3}>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#f1dca4]">
            GGSC · UEM Kolkata
          </p>
          <h3 className="mt-3 text-4xl uppercase leading-[1.02] tracking-wide text-[#FCFBF9] sm:text-6xl lg:text-7xl">
            Built together,
            <br />
            one event at a time
          </h3>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#FCFBF9]/85 sm:text-base">
            From the Cydropreneur stage to the Chamber of Secrets, this is the community behind the posters.
          </p>
        </div>
      </ZoomThrough>
    </div>
  );
}
