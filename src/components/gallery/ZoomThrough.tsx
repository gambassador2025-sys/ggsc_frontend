import { useEffect, useRef, useState, type ReactNode } from "react";

export type ZoomPhoto = { src: string; alt: string };

type Props = {
  /** The first photo is the one you fly into; up to twelve more float around it at different depths. */
  items: ZoomPhoto[];
  /** The headline, centred on screen; its words part as you pass between them. */
  headline: string;
  /** Shown over the first photo once it fills the screen. */
  children?: ReactNode;
  /** How much page scroll the flight takes, in screen heights. */
  length?: number;
  className?: string;
};

const P = 1000;
const START = P - P / 0.2;
const SLOTS = Array.from({ length: 12 }, (_, i) => {
  const d = 0.12 + i * 0.054;
  const reach = -START / P;
  const r = Math.max(0.17, (0.6 * (1 + reach * 0.05)) / (1 + reach * d));
  const a = i * 2.39996 + 0.6;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9, s: 0.12 - i * 0.0045, d };
});
const RADIUS = 10;
const QMAX = 2;
const FLIGHT = 0.9;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 4;
const IN = { hero: 1.6, from: 0.25, gap: 0.08, photo: 1.7, words: 0.55, wordGap: 0.09, word: 1.2, hint: 1.6 };
const IN_END = Math.max(IN.from + 11 * IN.gap + IN.photo, IN.words + 2 * IN.wordGap + IN.word, IN.hint + 0.8);

/**
 * A scroll-linked fly-through. The headline sits in the middle of the screen with photos composed around and
 * behind it at different depths. As the page scrolls you fly forward: the words part to let you through, the
 * photos stream out past you, and the middle photo grows until it fills the screen and your content plays in.
 */
export function ZoomThrough({ items, headline, children, length = 3, className = "" }: Props) {
  const host = useRef<HTMLElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const floats = useRef<(HTMLDivElement | null)[]>([]);
  const [arrived, setArrived] = useState(false);
  const parts = headline.split(" ");

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0;
    let frame = 0;
    let landed = false;
    let radiusCleared = false;
    let sized = 0;
    let then = performance.now();
    const look = { x: 0, y: 0, sx: 0, sy: 0 };
    const metrics = { top: 0, span: 1, w: window.innerWidth, h: window.innerHeight };
    const measure = () => {
      const b = el.getBoundingClientRect();
      metrics.top = b.top + window.scrollY;
      metrics.w = window.innerWidth;
      metrics.h = window.innerHeight;
      metrics.span = Math.max(1, el.offsetHeight - metrics.h);
    };
    const onMove = (e: PointerEvent) => {
      look.x = (e.clientX / metrics.w) * 2 - 1;
      look.y = (e.clientY / metrics.h) * 2 - 1;
      wake();
    };
    let onScreen = false;
    let running = false;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onResize = () => {
      measure();
      wake();
    };
    measure();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) measure();
      wake();
    });
    io.observe(el);
    const t0 = performance.now();

    // The entrance plays when the section is about to come into view (not when the page loads, which may be
    // thousands of pixels earlier), and only once the photos have decoded (or after 1.5s at most).
    let begin = reduced ? 0 : Infinity;
    let skip = reduced;
    let ready = false;
    let close = false;
    const kick = () => {
      if (ready && close && begin === Infinity) {
        begin = performance.now();
        wake();
      }
    };
    const starter = new IntersectionObserver(
      ([e]) => {
        close = e.isIntersecting;
        kick();
      },
      { rootMargin: "0px 0px -25% 0px" }
    );
    starter.observe(el);
    const imgs = [...el.querySelectorAll("img")];
    Promise.race([
      Promise.all(imgs.map((img) => img.decode().catch(() => undefined))),
      new Promise((r) => setTimeout(r, 1500)),
    ]).then(() => {
      ready = true;
      kick();
      wake();
    });

    function tick() {
      if (!onScreen) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const w = metrics.w;
      const h = metrics.h;
      const target = clamp((window.scrollY - metrics.top) / metrics.span, 0, 1);
      p = reduced || Math.abs(target - p) > 0.5 || Math.abs(target - p) < 0.0001 ? target : p + (target - p) * (1 - Math.exp(-dt * 12));
      const fp = clamp(p / FLIGHT, 0, 1);
      const k = fp * 0.8 + ease(fp) * 0.2;
      const move = -START * k;
      const f = 1 - Math.exp(-dt * 3.5);
      look.sx += (look.x - look.sx) * f;
      look.sy += (look.y - look.sy) * f;
      if (Math.abs(look.x - look.sx) < 0.001 && Math.abs(look.y - look.sy) < 0.001) {
        look.sx = look.x;
        look.sy = look.y;
      }
      let drifting = false;
      const idle = (now - t0) / 1000;
      if (!skip && begin === Infinity && target > 0.02) skip = true;
      const since = skip ? 1e3 : Math.max(0, (now - begin) / 1000);
      const entering = since < IN_END;
      const step = (delay: number, dur: number) => out(clamp((since - delay) / dur, 0, 1));

      // Keep the middle hero photo recessed initially so centered text reads cleanly, emerging smoothly as words part
      const heroIn = step(0, IN.hero);
      const heroReveal = clamp((fp - 0.04) / 0.22, 0, 1);
      const hz = START + move - (1 - heroIn) * P * 4;
      const near0 = P / (P - (START + move));
      const hs = P / (P - hz);
      const heroOpacity = clamp(heroIn * 3, 0, 1) * heroReveal;
      hero.current!.style.transform = fp >= 0.999
        ? "translate(-50%, -50%)"
        : `translate3d(-50%, -50%, 0) scale(${hs.toFixed(5)})`;
      if (near0 < 0.85) {
        radiusCleared = false;
        const radius = RADIUS * clamp((1 - near0) / 0.15, 0, 1);
        hero.current!.style.borderRadius = `${(radius / hs).toFixed(2)}px`;
      } else if (!radiusCleared) {
        radiusCleared = true;
        hero.current!.style.borderRadius = "0px";
      }
      hero.current!.style.opacity = heroOpacity.toFixed(3);
      hero.current!.style.visibility = heroOpacity <= 0.001 ? "hidden" : "";
      shade.current!.style.opacity = clamp((fp - 0.55) / 0.4, 0, 1).toFixed(3);

      // The headline: dead centre, scaling up as you close on it, its words parting outward.
      const z0 = -260;
      const tz = z0 + move;
      const near = P / Math.max(1, P - tz);
      title.current!.style.transform = `translate3d(-50%, -50%, 0) scale(${near.toFixed(4)})`;
      title.current!.style.opacity = (1 - clamp((tz - P * 0.15) / (P * 0.45), 0, 1)).toFixed(3);
      const spread = (near - P / (P - z0)) * w * 0.16;
      words.current.forEach((node, i) => {
        if (!node) return;
        const side = parts.length === 1 ? 0 : (i / (parts.length - 1)) * 2 - 1;
        const rise = 1 - step(IN.words + i * IN.wordGap, IN.word);
        node.style.transform = `translate3d(${(side * spread).toFixed(1)}px, ${(rise * 0.6).toFixed(3)}em, 0)`;
        node.style.opacity = clamp(1 - rise * 1.4, 0, 1).toFixed(3);
      });
      hint.current!.style.opacity = (0.75 * step(IN.hint, 0.8) * (1 - clamp(p / 0.04, 0, 1))).toFixed(3);

      floats.current.forEach((node, i) => {
        if (!node) return;
        const s = SLOTS[i % SLOTS.length];
        const sz = START * s.d;
        const arrive = step(IN.from + i * IN.gap, IN.photo);
        const back = (1 - arrive) * P * 1.5;
        const z = sz + move - back;
        const grow = (P - sz) / P;
        const drift = reduced ? 0 : Math.sin(idle * 0.5 + i * 1.7) * 6;
        const depth = clamp(1.6 - s.d, 0.2, 1.4);
        const px = -look.sx * 28 * depth * grow;
        const py = -look.sy * 18 * depth * grow;
        const sySafe = w < 640 && Math.abs(s.y) < 0.22 ? (s.y >= 0 ? 0.22 : -0.22) : s.y;
        const q = P / (P - Math.min(z, P * 0.95));
        node.style.transform = `translate(-50%, -50%) translate(${((s.x * w * grow + px) * q).toFixed(1)}px, ${((sySafe * h * grow + py + drift * grow) * q).toFixed(1)}px) scale(${(q / QMAX).toFixed(5)})`;
        if (sized !== w) {
          node.style.width = `${(s.s * w * grow * (w < 640 ? 1.5 : 1) * QMAX).toFixed(1)}px`;
          node.style.borderRadius = `${(RADIUS * grow * QMAX).toFixed(2)}px`;
        }
        const fog = clamp((z + back + P * 1.35) / (P * 0.5), 0, 1) * clamp(arrive * 4, 0, 1);
        node.style.opacity = (fog * (1 - clamp((z - P * 0.25) / (P * 0.3), 0, 1))).toFixed(3);
        node.style.visibility = z > P * 0.55 || fog === 0 ? "hidden" : "";
        if (!reduced && z < P * 0.55 && fog > 0) drifting = true;
      });
      sized = w;

      if (!landed && fp > 0.999) {
        landed = true;
        setArrived(true);
      } else if (landed && fp < 0.99) {
        landed = false;
        setArrived(false);
      }
      if (!drifting && !entering && p === target && look.sx === look.x && look.sy === look.y) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      starter.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
    };
  }, [items, parts.length]);

  return (
    <section ref={host} className={`relative ${className}`} style={{ height: `${(length + 1) * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0 isolate">
          {items.slice(1, SLOTS.length + 1).map((it, i) => (
            <div
              key={it.src}
              ref={(el) => {
                floats.current[i] = el;
              }}
              className="absolute left-1/2 top-1/2 aspect-[4/5] overflow-hidden will-change-transform"
              style={{ opacity: 0, zIndex: SLOTS.length - i + 1 }}
            >
              <img src={it.src} alt="" decoding="async" draggable={false} className="h-full w-full object-cover" />
            </div>
          ))}
          <div ref={hero} className="absolute left-1/2 top-1/2 z-0 h-svh w-screen overflow-hidden" style={{ opacity: 0, visibility: "hidden" }}>
            <img src={items[0].src} alt={items[0].alt} decoding="async" draggable={false} className="h-full w-full object-cover" />
            <div ref={shade} className="absolute inset-0 bg-gradient-to-t from-[#0a1222]/80 via-[#0a1222]/45 to-[#0a1222]/55" style={{ opacity: 0 }} />
          </div>
        </div>
        <h2
          ref={title}
          aria-label={headline}
          className="pointer-events-none absolute left-1/2 top-1/2 z-[15] w-[92vw] whitespace-nowrap text-center text-[clamp(1.3rem,5.2vw,6rem)] font-semibold uppercase leading-[0.95] tracking-[-0.01em] text-royal-dark will-change-transform"
          style={{ textShadow: "0 0 28px rgba(250,249,246,0.95), 0 0 10px rgba(250,249,246,0.85)" }}
        >
          {parts.map((word, i) => (
            <span
              key={i}
              aria-hidden="true"
              ref={(el) => {
                words.current[i] = el;
              }}
              className={`inline-block will-change-transform ${i < parts.length - 1 ? "mr-[0.26em]" : ""}`}
              style={{ opacity: 0 }}
            >
              {word}
            </span>
          ))}
        </h2>
        <p
          ref={hint}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[5vh] left-1/2 z-[5] -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.3em] text-royal/70"
          style={{ opacity: 0 }}
        >
          Scroll ↓
        </p>
        <div data-arrived={arrived} className="zoom-outro pointer-events-none absolute inset-0 z-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          {children}
        </div>
        <style>{`
          .zoom-outro { opacity: 0; transition: opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1); }
          .zoom-outro[data-arrived="true"] { opacity: 1; transition-duration: 0.6s; }
          .zoom-outro :is(h1, h2, h3, p, a, button) { transform: translateY(24px); opacity: 0; transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1); }
          .zoom-outro[data-arrived="true"] :is(h1, h2, h3, p, a, button) { transform: none; opacity: 1; transition: transform 1.1s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1); }
          .zoom-outro[data-arrived="true"] :is(a, button) { pointer-events: auto; }
          .zoom-outro[data-arrived="true"] :is(p) { transition-delay: 0.12s; }
          .zoom-outro[data-arrived="true"] :is(a, button) { transition-delay: 0.22s; }
          @media (prefers-reduced-motion: reduce) { .zoom-outro, .zoom-outro * { transition: none !important; } }
        `}</style>
      </div>
    </section>
  );
}

export default ZoomThrough;
