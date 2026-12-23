import { useEffect, useRef, useState } from "react";
import { ARCHIVE_EVENTS, FEATURED_EVENTS, type EventItem } from "../data/eventsData";
import GuideTour from "../components/events/GuideTour";
import { smoothScroll } from "../components/smoothScroll";
import museumWallPc from "../assets/events/museum-wall-pc.jpg";
import museumWallMobile from "../assets/events/museum-wall-mobile.jpg";

const ALL_EVENTS: EventItem[] = [...FEATURED_EVENTS, ...ARCHIVE_EVENTS];

export default function Events() {
  const sectionRef = useRef<HTMLElement>(null);
  const [doorsOpened, setDoorsOpened] = useState(false);
  const [doorsHidden, setDoorsHidden] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [showTour, setShowTour] = useState(false);

  // Stage 1: automatically open the doors when #events scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || doorsOpened) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDoorsOpened(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [doorsOpened]);

  // Remove door overlay from pointer hit-testing after opening transition
  useEffect(() => {
    if (!doorsOpened) return;
    const t = window.setTimeout(() => setDoorsHidden(true), 1050);
    return () => window.clearTimeout(t);
  }, [doorsOpened]);

  // Return to all-frames wall on Esc when viewing an enlarged exhibit
  useEffect(() => {
    if (!selectedEvent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedEvent(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedEvent]);

  const enterInteractiveTour = () => {
    setSelectedEvent(null);
    setShowTour(true);
    requestAnimationFrame(() => {
      if (sectionRef.current) smoothScroll(sectionRef.current, true);
    });
  };

  const exitInteractiveTour = () => {
    setShowTour(false);
    requestAnimationFrame(() => {
      if (sectionRef.current) smoothScroll(sectionRef.current, true);
    });
  };

  if (showTour) {
    return (
      <section ref={sectionRef} id="events" className="relative w-full bg-[#0a1222]">
        <GuideTour onExit={exitInteractiveTour} onError={exitInteractiveTour} />
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="events"
      className="relative w-full min-h-screen bg-[#02066F] text-[#F5F2EB] overflow-hidden select-none"
    >
      {/* Frameless Royal-Blue Museum Wall Backgrounds (PC Landscape & Mobile Portrait) */}
      <img
        src={museumWallPc}
        alt=""
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <img
        src={museumWallMobile}
        alt=""
        aria-hidden="true"
        className="pointer-events-none block md:hidden absolute inset-0 h-full w-full object-cover object-bottom"
      />

      {/* Warm museum gallery lighting & subtle vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background: selectedEvent
            ? "radial-gradient(ellipse at 50% 18%, rgba(255,222,158,0.22) 0%, rgba(2,6,111,0.58) 52%, rgba(1,3,52,0.88) 100%)"
            : "radial-gradient(ellipse at 50% 12%, rgba(255,222,158,0.14), transparent 60%), linear-gradient(180deg, rgba(1,4,56,0.42) 0%, transparent 25%, rgba(1,4,56,0.35) 100%)",
        }}
      />

      {/* Stage 1: Animated Royal Blue & Gold Double Doors */}
      {!doorsHidden && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-40 flex transition-opacity duration-500 ${
            doorsOpened ? "opacity-0 delay-500" : "opacity-100"
          }`}
        >
          <div
            className={`relative h-full w-1/2 border-r-2 border-[#D4AF37]/70 bg-gradient-to-br from-[#06104E] via-[#02066F] to-[#01043D] shadow-[inset_-12px_0_30px_rgba(0,0,0,0.55)] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              doorsOpened ? "-translate-x-full" : "translate-x-0"
            }`}
          >
            <div className="absolute inset-6 sm:inset-10 border border-[#D4AF37]/35 rounded-sm" />
            <div className="absolute right-4 sm:right-7 top-1/2 -translate-y-1/2">
              <span className="block h-14 w-2 rounded-full bg-gradient-to-b from-[#FDEAA2] via-[#D4AF37] to-[#8C6718] shadow-md" />
            </div>
          </div>
          <div
            className={`relative h-full w-1/2 border-l-2 border-[#D4AF37]/70 bg-gradient-to-bl from-[#06104E] via-[#02066F] to-[#01043D] shadow-[inset_12px_0_30px_rgba(0,0,0,0.55)] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              doorsOpened ? "translate-x-full" : "translate-x-0"
            }`}
          >
            <div className="absolute inset-6 sm:inset-10 border border-[#D4AF37]/35 rounded-sm" />
            <div className="absolute left-4 sm:left-7 top-1/2 -translate-y-1/2">
              <span className="block h-14 w-2 rounded-full bg-gradient-to-b from-[#FDEAA2] via-[#D4AF37] to-[#8C6718] shadow-md" />
            </div>
          </div>
        </div>
      )}

      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-60 sm:pb-72 md:pb-80">
        {/* Top Bar: Heading on Left, Interactive CTA / Back Button on Right */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-2 sm:mb-3">
          <div>
            <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.26em] text-[#FDEAA2]">
              GGSC · UEM Kolkata
            </p>
            <h2 className="mt-1 text-3xl sm:text-5xl font-extrabold uppercase tracking-wider text-white drop-shadow-md">
              Events Hall
            </h2>
            <div className="w-20 h-1.5 bg-[#D4AF37] mt-2.5 rounded-full" />
          </div>

          {selectedEvent ? (
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/80 bg-[#02066F]/90 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FDEAA2] shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-200 hover:bg-[#FDEAA2] hover:text-[#02066F]"
            >
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={enterInteractiveTour}
              className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/80 bg-[#F5F2EB] px-5 py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#02066F] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-200 hover:bg-[#FDEAA2] hover:scale-[1.02] active:scale-95"
            >
              <span>Enter the Interactive Experience</span>
              <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>

        {!selectedEvent ? (
          <>
            {/* Mobile-only All-Frames Wall View: smaller frames in 3, 2, 1 order */}
            <div className="md:hidden mt-6 max-w-xs mx-auto flex flex-col items-center gap-3">
              <div className="grid grid-cols-3 gap-2.5 items-center justify-items-center">
                {ALL_EVENTS.slice(0, 3).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    aria-label={`Inspect ${ev.title}`}
                    className="group flex flex-col items-center cursor-pointer focus:outline-none"
                  >
                    <div className="relative w-[96px] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.04]">
                      <img
                        src={ev.framedPoster}
                        alt={ev.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)]"
                      />
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex justify-center gap-3">
                {ALL_EVENTS.slice(3, 5).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    aria-label={`Inspect ${ev.title}`}
                    className="group flex flex-col items-center cursor-pointer focus:outline-none"
                  >
                    <div className="relative w-[96px] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.04]">
                      <img
                        src={ev.framedPoster}
                        alt={ev.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)]"
                      />
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex justify-center">
                {ALL_EVENTS.slice(5, 6).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    aria-label={`Inspect ${ev.title}`}
                    className="group flex flex-col items-center cursor-pointer focus:outline-none"
                  >
                    <div className="relative w-[96px] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.04]">
                      <img
                        src={ev.framedPoster}
                        alt={ev.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.75)]"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop All-Frames Wall View (unchanged) */}
            <div className="hidden md:grid -mt-4 max-w-xl mx-auto grid-cols-3 gap-x-5 gap-y-4 items-center justify-items-center">
              {ALL_EVENTS.map((ev, idx) => {
                const offsets = [
                  "translate-y-0",
                  "translate-y-5",
                  "-translate-y-2",
                  "translate-y-1",
                  "translate-y-6",
                  "-translate-y-1",
                ];
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    aria-label={`Inspect ${ev.title}`}
                    className={`group flex flex-col items-center cursor-pointer focus:outline-none ${offsets[idx] ?? ""}`}
                  >
                    <div className="relative w-full max-w-[150px] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.04]">
                      <img
                        src={ev.framedPoster}
                        alt={ev.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.75)]"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* Enlarged Exhibit View on the Royal-Blue Museum Wall */
          <div className="flex flex-col items-center max-w-3xl mx-auto">
            <div className="w-full max-w-[360px] sm:max-w-[420px]">
              <img
                src={selectedEvent.framedPoster}
                alt={selectedEvent.title}
                className="w-full h-auto object-contain drop-shadow-[0_28px_50px_rgba(0,0,0,0.85)]"
              />
            </div>

            {/* Museum Brass Plaque & Clear Event Description */}
            <div className="mt-7 w-full rounded-xl border-2 border-[#C9A24A]/80 bg-gradient-to-b from-[#06115B]/95 to-[#02063E]/95 p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.7)] text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FDEAA2]">
                {selectedEvent.statusLabel} · {selectedEvent.date} · {selectedEvent.venue}
              </p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-wide text-white">
                {selectedEvent.title}
              </h3>
              <p className="mt-1 text-sm italic text-[#FDEAA2]/90">
                {selectedEvent.tagline}
              </p>

              <div className="mx-auto my-4 h-px w-24 bg-[#C9A24A]/60" />

              <p className="text-sm sm:text-base leading-relaxed text-[#F5F2EB]/90 text-left">
                {selectedEvent.story}
              </p>

              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-xs sm:text-sm text-[#F5F2EB]/85">
                {selectedEvent.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span className="text-[#D4AF37]" aria-hidden="true">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {selectedEvent.techBadges && selectedEvent.techBadges.length > 0 && (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {selectedEvent.techBadges.map((b) => (
                    <span
                      key={b}
                      className="rounded-full border border-[#D4AF37]/45 bg-[#0A1888]/75 px-3 py-1 font-mono text-[11px] text-[#FDEAA2]"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
