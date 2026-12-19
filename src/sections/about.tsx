import { Fragment, useEffect, useMemo, useRef } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import aboutDesign from "../assets/section_divider/About_design.webp";
import ggscLogo from "../assets/icons/GGSC.webp";
import aboutEventDivider from "../assets/section_divider/About_Event_section_divider_pc.webp";

const HEADING_TEXT = "The next generation of AI builders starts here.";
const PARAGRAPH_TEXT =
  "GGSC is the official Google Gemini Student Community at UEM Kolkata, part of the Google Student Ambassador Program. We unite students across engineering, design, and research into a unified AI-learning community.";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function useScrubbedChars(
  ref: React.RefObject<HTMLElement | null>,
  offset: ["start 85%" | "start 80%", "start 55%" | "start 40%"],
  mode: "heading" | "paragraph",
  reduceMotion: boolean
) {
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const { scrollYProgress } = useScroll({ target: ref, offset });

  const applyProgress = (progress: number) => {
    const els = charRefs.current;
    const total = els.length;
    if (!total) return;

    const span = mode === "heading" ? 0.35 : 0.3;
    const denom = Math.max(1, total - 1);

    for (let i = 0; i < total; i++) {
      const el = els[i];
      if (!el) continue;
      if (reduceMotion) {
        el.style.opacity = "1";
        if (mode === "heading") el.style.transform = "translate3d(0, 0px, 0)";
        continue;
      }
      const start = (i / denom) * (1 - span);
      const t = clamp01((progress - start) / span);
      if (mode === "heading") {
        const eased = 1 - (1 - t) * (1 - t);
        el.style.opacity = eased.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - eased) * 25).toFixed(2)}px, 0)`;
      } else {
        el.style.opacity = (0.15 + 0.85 * t).toFixed(3);
      }
    }
  };

  useEffect(() => {
    applyProgress(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  useMotionValueEvent(scrollYProgress, "change", applyProgress);

  return charRefs;
}

function SplitWords({
  text,
  charRefs,
  initialOpacity,
  initialY,
}: {
  text: string;
  charRefs: React.MutableRefObject<Array<HTMLSpanElement | null>>;
  initialOpacity: number;
  initialY?: number;
}) {
  const words = useMemo(() => text.split(" "), [text]);
  let charIndex = 0;

  return (
    <>
      {words.map((word, wIdx) => (
        <Fragment key={wIdx}>
          <span className="word">
            {Array.from(word).map((ch) => {
              const idx = charIndex++;
              return (
                <span
                  key={idx}
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  className="char"
                  style={{
                    opacity: initialOpacity,
                    transform: initialY ? `translate3d(0, ${initialY}px, 0)` : undefined,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {wIdx < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

export default function About() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const reduceMotion = !!useReducedMotion();

  const headingChars = useScrubbedChars(headingRef, ["start 85%", "start 55%"], "heading", reduceMotion);
  const paragraphChars = useScrubbedChars(paragraphRef, ["start 80%", "start 40%"], "paragraph", reduceMotion);

  return (
    <section
      id="about"
      className="w-full min-h-screen bg-beige text-royal-dark relative z-20 flex flex-col justify-start items-center -mt-0.5 pt-0.5 sm:pt-10 pb-0 max-w-full"
    >
      {/* Content wrapper with kinetic marquee framing */}
      <div className="w-full relative flex flex-col items-center px-6 pb-8 sm:pb-12 -translate-y-12 sm:translate-y-0">
        {/* High-visibility continuous horizontal marquee banners */}
        <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none select-none z-10 flex flex-col justify-between w-full max-w-full">
        {/* Top Row: Shifted upwards, 100% unmasked with FoglihtenNo07 */}
        <div className="overflow-hidden w-full max-w-full -translate-y-16 sm:-translate-y-24 md:-translate-y-32 lg:-translate-y-40">
          <div className="animate-marquee-continuous font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl uppercase tracking-wider whitespace-nowrap opacity-100">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                className="flex items-center gap-4 sm:gap-8 pr-4 sm:pr-8"
                aria-hidden={copyIdx === 1}
              >
                <span className="text-[#02066F]">LEARN</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#D4AF37]">CREATE</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#850101]">LEAD</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#D4AF37]">INSPIRE</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#02066F]">BUILD</span>
                <span className="text-[#D4AF37]">▪</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row: Inside visible viewport bounds, 100% unmasked with FoglihtenNo07 */}
        <div className="overflow-hidden w-full max-w-full py-2 translate-y-12 sm:translate-y-16 md:translate-y-20">
          <div className="animate-marquee-continuous-reverse font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl uppercase tracking-wider whitespace-nowrap opacity-100">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                className="flex items-center gap-4 sm:gap-8 pr-4 sm:pr-8"
                aria-hidden={copyIdx === 1}
              >
                <span className="text-[#02066F]">DESIGN</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#D4AF37]">CODE</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#850101]">GEMINI</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#D4AF37]">AI</span>
                <span className="text-[#D4AF37]">▪</span>
                <span className="text-[#02066F]">INNOVATE</span>
                <span className="text-[#D4AF37]">▪</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top section: Ornamental flourish (fully unmasked, highest priority z-30) */}
      <div className="max-w-4xl w-full text-center flex flex-col items-center relative z-30 -mt-12 sm:-mt-20 md:-mt-28 lg:-mt-36">
        <img
          src={aboutDesign}
          alt="Ornamental Flourish"
          loading="lazy"
          decoding="async"
          className="w-64 sm:w-80 md:w-[400px] lg:w-[460px] h-auto opacity-100 mb-1 sm:mb-2 select-none pointer-events-none drop-shadow-xs"
        />

        <h2
          ref={headingRef}
          aria-label={HEADING_TEXT}
          className="hero-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-royal-dark -mt-3 sm:-mt-5 md:-mt-6 mb-4"
        >
          <SplitWords
            text={HEADING_TEXT}
            charRefs={headingChars}
            initialOpacity={reduceMotion ? 1 : 0}
            initialY={reduceMotion ? 0 : 25}
          />
        </h2>

        <p
          ref={paragraphRef}
          aria-label={PARAGRAPH_TEXT}
          className="hero-description max-w-3xl text-base sm:text-lg md:text-xl text-royal-dark/85 leading-relaxed font-light mx-auto"
        >
          <SplitWords
            text={PARAGRAPH_TEXT}
            charRefs={paragraphChars}
            initialOpacity={reduceMotion ? 1 : 0.15}
          />
        </p>
      </div>

      {/* Community Spotlight & Metrics Card (Silver-Toned Translucent Glass with Hover Sheen) */}
      <div className="group max-w-2xl w-full mt-8 mb-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white/60 via-slate-100/35 to-slate-200/25 hover:from-white/75 hover:via-slate-100/50 hover:to-slate-200/40 backdrop-blur-xl border border-white/80 hover:border-white shadow-[0_8px_32px_0_rgba(148,163,184,0.25),inset_0_1px_2px_rgba(255,255,255,0.95)] hover:shadow-[0_20px_48px_0_rgba(180,195,215,0.45),inset_0_1px_3px_rgba(255,255,255,1)] hover:-translate-y-1 transition-all duration-500 ease-out text-center relative z-20 overflow-hidden cursor-default">
        {/* Silver Shimmer Beam on Hover */}
        <div className="absolute inset-0 -translate-x-[120%] group-hover:translate-x-[120%] transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none" />

        {/* Ambient Silver Corner Glow */}
        <div className="absolute -top-10 -right-10 w-28 h-28 bg-gradient-to-br from-white via-slate-200/50 to-transparent rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

        {/* GGSC Community Logo */}
        <div className="flex items-center justify-center mb-4">
          <img
            src={ggscLogo}
            alt="GGSC Logo"
            loading="lazy"
            decoding="async"
            className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-sm select-none pointer-events-none"
          />
        </div>

        <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight mb-3">
          <span className="text-[#02066F] block">ONE COMMUNITY.</span>
          <span className="text-[#D4AF37] block">INFINITE POTENTIAL.</span>
        </h3>

        <p className="text-sm sm:text-base text-royal-dark/75 max-w-lg mx-auto mb-6 leading-relaxed">
          GGSC unites the builders, researchers, designers and dreamers of UEM Kolkata, all powered by Google Gemini.
        </p>

        {/* Key Community Metrics */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-300/40">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#4285F4]">
              200+
            </div>
            <div className="text-xs uppercase tracking-wider font-semibold text-royal-dark/60 mt-1">
              Members
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#EA4335]">
              12+
            </div>
            <div className="text-xs uppercase tracking-wider font-semibold text-royal-dark/60 mt-1">
              Events
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#FBBC05]">
              3
            </div>
            <div className="text-xs uppercase tracking-wider font-semibold text-royal-dark/60 mt-1">
              Awards
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Section Divider between About and Events */}
      <div className="w-full relative z-20 select-none pointer-events-none mt-auto -mb-px">
        <div className="relative w-full aspect-[2172/654] overflow-hidden -mt-6 sm:-mt-10 md:-mt-16">
          <div className="relative w-full">
            <svg
              viewBox="0 0 2172 724"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full"
            >
              <path
                d="M 0 455 L 217 455 L 434 515 L 651 535 L 868 565 L 1086 590 L 1303 590 L 1520 585 L 1737 545 L 1954 510 L 2172 445 L 2172 725 L 0 725 Z"
                fill="#0a1222"
              />
            </svg>
            <img
              src={aboutEventDivider}
              alt="About to Events Section Divider"
              loading="lazy"
              decoding="async"
              className="relative block w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
