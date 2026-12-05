import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ALL_MOMENTS, COMMUNITY_MOMENT } from "../components/events/museumExhibits";

gsap.registerPlugin(ScrollTrigger);

type Corner = "tr" | "tl" | "br" | "bl";

// x / y: centre in % of the stage, w / mw: width in vw (desktop / mobile, 0 = hidden on mobile)
const LAYOUT: Array<{ x: number; y: number; w: number; mw: number; gray: boolean; c: Corner }> = [
  { x: 14, y: 16, w: 14, mw: 30, gray: false, c: "tr" },
  { x: 32, y: 21, w: 7, mw: 0, gray: true, c: "tl" },
  { x: 62, y: 15, w: 12, mw: 26, gray: false, c: "br" },
  { x: 85, y: 20, w: 14, mw: 32, gray: false, c: "tr" },
  { x: 7, y: 45, w: 10, mw: 22, gray: true, c: "bl" },
  { x: 8, y: 68, w: 8, mw: 0, gray: false, c: "tr" },
  { x: 93, y: 62, w: 8, mw: 0, gray: true, c: "tl" },
  { x: 93, y: 44, w: 10, mw: 24, gray: true, c: "bl" },
  { x: 16, y: 84, w: 15, mw: 34, gray: false, c: "tr" },
  { x: 40, y: 88, w: 9, mw: 22, gray: false, c: "br" },
  { x: 62, y: 87, w: 11, mw: 28, gray: true, c: "tl" },
  { x: 87, y: 85, w: 12, mw: 30, gray: false, c: "tr" },
  { x: 48, y: 8, w: 8, mw: 20, gray: true, c: "bl" },
];

const NOTCH = 18;
const clipFor = (c: Corner) =>
  ({
    tr: `polygon(0 0, calc(100% - ${NOTCH}px) 0, 100% ${NOTCH}px, 100% 100%, 0 100%)`,
    tl: `polygon(${NOTCH}px 0, 100% 0, 100% 100%, 0 100%, 0 ${NOTCH}px)`,
    br: `polygon(0 0, 100% 0, 100% calc(100% - ${NOTCH}px), calc(100% - ${NOTCH}px) 100%, 0 100%)`,
    bl: `polygon(0 0, 100% 0, 100% 100%, ${NOTCH}px 100%, 0 calc(100% - ${NOTCH}px))`,
  })[c];

const MEMORIES = ALL_MOMENTS.filter((m) => m.id !== COMMUNITY_MOMENT.id).slice(0, LAYOUT.length);

export default function Gallery() {
  const rootRef = useRef<HTMLElement>(null);
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduce) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-memory]");
      const hero = root.querySelector<HTMLElement>("[data-hero]")!;
      const heroImg = hero.querySelector("img")!;
      const text = root.querySelector("[data-center]")!;
      const outro = root.querySelector("[data-outro]")!;
      const hint = root.querySelector("[data-hint]")!;

      // Where the hero photo sits in the collage before it zooms to full screen
      const tile = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        const mobile = W < 768;
        const sc = (mobile ? 34 : 16) / 100;
        const cx = ((mobile ? 70 : 80) / 100) * W;
        const cy = (mobile ? 0.74 : 0.68) * H;
        return { sc, x: cx - (W * sc) / 2, y: cy - (H * sc) / 2 };
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * 4.5}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Memories drift outwards and fade, one after another
      items.forEach((el, i) => {
        const x = Number(el.dataset.x);
        const y = Number(el.dataset.y);
        const dir = i % 2 ? 1 : -1;
        tl.to(
          el,
          {
            x: () => ((x - 50) / 100) * window.innerWidth * 1.4,
            y: () => ((y - 50) / 100) * window.innerHeight * 1.4,
            rotation: dir * (4 + (i % 4) * 2),
            scale: 0.88,
            ease: "power1.in",
            duration: 4 + (i % 3) * 0.6,
          },
          i * 0.15
        );
        tl.to(el, { opacity: 0, ease: "power1.in", duration: 2.2 }, 1.8 + i * 0.18);
      });

      tl.to(hint, { opacity: 0, duration: 0.6 }, 0.1);
      tl.to(text, { opacity: 0, y: -40, scale: 0.96, duration: 1.8 }, 0.5);

      // One photo zooms to fill the screen, then the caption appears
      tl.fromTo(
        hero,
        {
          x: () => tile().x,
          y: () => tile().y,
          scale: () => tile().sc,
          clipPath: `polygon(0 0, 100% 0, 100% 92%, 92% 100%, 0 100%)`,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          clipPath: `polygon(0 0, 100% 0, 100% 100%, 100% 100%, 0 100%)`,
          ease: "power2.inOut",
          duration: 3,
        },
        4.6
      );
      tl.fromTo(heroImg, { scale: 1.25 }, { scale: 1, ease: "power2.inOut", duration: 3 }, 4.6);
      tl.fromTo(outro, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, 7.4);
      tl.to({}, { duration: 1.4 }, 8.6);
    }, root);

    // Images above this section load late and shift the page; re-measure the pin when the height changes
    let lastH = document.body.scrollHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (Math.abs(document.body.scrollHeight - lastH) <= 2) return;
        ScrollTrigger.refresh();
        lastH = document.body.scrollHeight;
      }, 200);
    });
    ro.observe(document.body);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      ctx.revert();
    };
  }, [reduce]);

  const outro = (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#f1dca4]">GGSC · UEM Kolkata</p>
      <h3 className="mt-3 text-4xl sm:text-6xl lg:text-7xl uppercase tracking-wide leading-[1.02] text-[#FCFBF9]">
        Built together,
        <br />
        one event at a time
      </h3>
      <p className="mt-4 max-w-xl text-sm sm:text-base text-[#FCFBF9]/85 leading-relaxed">
        From the Cydropreneur stage to the Chamber of Secrets, this is the community behind the posters.
      </p>
    </>
  );

  if (reduce) {
    return (
      <section id="gallery" className="w-full bg-beige text-royal-dark py-20 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto text-center mb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-royal/70 mb-2">Gallery · GGSC UEM Kolkata</p>
          <h2 className="text-4xl sm:text-6xl uppercase tracking-wider">Moments that stay with us</h2>
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...MEMORIES, COMMUNITY_MOMENT].map((m) => (
            <img key={m.id} src={m.src} alt={m.title} loading="lazy" decoding="async" className="w-full aspect-[4/3] object-cover rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="gallery" ref={rootRef} className="relative w-full h-svh overflow-hidden bg-[#faf9f6] text-royal-dark">
      {MEMORIES.map((m, i) => {
        const l = LAYOUT[i];
        return (
          <div
            key={m.id}
            data-memory
            data-x={l.x}
            data-y={l.y}
            className={`absolute z-10 will-change-transform ${l.mw === 0 ? "hidden md:block" : ""}`}
            style={
              {
                left: `${l.x}%`,
                top: `${l.y}%`,
                translate: "-50% -50%",
                "--w": `${l.w}vw`,
                "--mw": `${l.mw}vw`,
              } as React.CSSProperties
            }
          >
            <img
              src={m.src}
              alt={m.title}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`block h-auto w-[var(--mw)] md:w-[var(--w)] ${l.gray ? "grayscale opacity-80" : ""}`}
              style={{ clipPath: clipFor(l.c) }}
            />
          </div>
        );
      })}

      {/* Hero photo: full-viewport layer that starts as a small tile */}
      <div data-hero className="absolute left-0 top-0 z-20 h-full w-full origin-top-left will-change-transform">
        <img
          src={COMMUNITY_MOMENT.src}
          alt={COMMUNITY_MOMENT.title}
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1222]/85 via-[#0a1222]/25 to-transparent" />
      </div>

      <div data-center className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
        <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-royal/70 mb-3">Gallery · GGSC UEM Kolkata</p>
        <h2 className="text-5xl sm:text-7xl lg:text-8xl uppercase tracking-wide leading-[0.98]">
          {ALL_MOMENTS.length} moments
          <br />
          <span className="text-royal/80">worth keeping</span>
        </h2>
        <p className="mt-4 max-w-md text-sm sm:text-base text-royal-dark/70">
          Photos from Cydropreneur and Chamber of Secrets. Scroll and watch them drift away.
        </p>
      </div>

      <div data-outro className="absolute inset-x-0 bottom-0 z-40 px-6 pb-14 sm:px-14 sm:pb-20 pointer-events-none opacity-0">
        {outro}
      </div>

      <p data-hint className="absolute bottom-6 inset-x-0 z-30 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-royal/60">
        Scroll ↓
      </p>
    </section>
  );
}
