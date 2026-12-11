import { useMemo, useState } from "react";
import ZoomThrough, { type ZoomPhoto } from "../components/gallery/ZoomThrough";
import { ALL_MOMENTS, COMMUNITY_MOMENT } from "../components/events/museumExhibits";

const GALLERY_FLOAT_IDS = [
  "cydro-smile",
  "cos-candid",
  "cydro-felicitation",
  "cos-collab",
  "cydro-qa-mentor",
  "cos-hall-discussion",
  "cydro-crowd",
  "cos-clue-solving",
  "cydro-hands-on",
  "cydro-mic",
  "cos-desk",
  "cydro-audience-mic",
];

export default function Gallery() {
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // First photo fills the screen at the end (group on stage); 12 group & candid community photos float around it
  const items = useMemo<ZoomPhoto[]>(() => {
    const byId = new Map(ALL_MOMENTS.map((m) => [m.id, m]));
    const count = window.innerWidth < 640 ? 8 : 12;
    const picked = GALLERY_FLOAT_IDS.map((id) => byId.get(id)).filter((m): m is NonNullable<typeof m> => Boolean(m));
    return [COMMUNITY_MOMENT, ...picked.slice(0, count)].map((m) => ({ src: m.src, alt: m.title }));
  }, []);

  const reducedMoments = useMemo(
    () => ALL_MOMENTS.filter((m) => !m.id.startsWith("mysti-") && !m.id.startsWith("game-")),
    [],
  );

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
          {reducedMoments.map((m) => (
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
