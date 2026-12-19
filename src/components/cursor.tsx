import { useEffect, useRef, useState } from "react";

const DESKTOP_CURSOR_QUERY =
  "(hover: hover) and (pointer: fine) and (min-width: 768px)";

const MAX_TRAIL_POINTS = 16;
const TRAIL_LIFETIME_MS = 220;
// Anchor behind the arrow's center/tail so the trail flows cleanly behind the cursor instead of obscuring the tip
const TRAIL_OFFSET_X = 9;
const TRAIL_OFFSET_Y = 12;

const NON_BACKGROUND_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "option",
  '[role="button"]',
  '[role="link"]',
  '[role="dialog"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[role="tab"]',
  '[data-cursor="pointer"]',
  ".cursor-pointer",
  '[contenteditable="true"]',
  "img",
  "picture",
  "svg",
  "audio",
  "iframe",
  "canvas",
  ".leaflet-container",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "li",
  "blockquote",
  "code",
  "pre",
  "span",
  "strong",
  "em",
  "small",
  "figcaption",
  ".footer-letter",
  "[data-contact-card]",
].join(",");

function isOverForegroundElement(target: HTMLElement | null): boolean {
  if (!target) return false;
  if (target.closest(NON_BACKGROUND_SELECTOR)) return true;
  if (target.style.cursor === "pointer") return true;
  // Treat video elements as foreground except the full-bleed hero background video
  if (target.closest("video") && !target.closest("#home")) return true;
  return false;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

function canUseCustomCursor(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(DESKTOP_CURSOR_QUERY).matches;
}

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const isVisibleRef = useRef(false);
  const isInContactRef = useRef(false);
  const isPointerRef = useRef(false);
  const isTrailHiddenRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isPointer, setIsPointer] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isTrailHidden, setIsTrailHidden] = useState(false);
  const [isEnabled, setIsEnabled] = useState<boolean>(canUseCustomCursor);
  // True while the mouse is inside one of the two Contact cards, which use their own gold cursor
  const [isInContact, setIsInContact] = useState(false);

  // React immediately when switching between PC and mobile/responsive viewports (e.g. DevTools)
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_CURSOR_QUERY);

    const updateEnabled = () => {
      setIsEnabled(mq.matches);
    };

    const handleTouchStart = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };

    updateEnabled();
    mq.addEventListener("change", updateEnabled);
    window.addEventListener("resize", updateEnabled, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });

    return () => {
      mq.removeEventListener("change", updateEnabled);
      window.removeEventListener("resize", updateEnabled);
      window.removeEventListener("touchstart", handleTouchStart);
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) {
      document.body.classList.remove("custom-cursor-active");
      isVisibleRef.current = false;
      isInContactRef.current = false;
      isPointerRef.current = false;
      isTrailHiddenRef.current = false;
      setIsVisible(false);
      setIsPointer(false);
      setIsClicked(false);
      setIsTrailHidden(false);
      setIsInContact(false);
      return;
    }

    document.body.classList.add("custom-cursor-active");

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    const points: TrailPoint[] = [];
    let rafId = 0;

    const sizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const clearTrail = () => {
      points.length = 0;
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const renderTrail = () => {
      if (!ctx || !canvas) {
        rafId = 0;
        return;
      }

      const now = performance.now();
      while (points.length && now - points[0].t > TRAIL_LIFETIME_MS) {
        points.shift();
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (!isVisibleRef.current || isInContactRef.current) {
        rafId = 0;
        return;
      }

      if (points.length >= 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Draw tapered ribbon in two lightweight passes (no shadowBlur for zero lag)
        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const age = 1 - (now - curr.t) / TRAIL_LIFETIME_MS;
          const t = (i / (points.length - 1)) * Math.max(0, age);
          if (t <= 0.02) continue;

          // Rich outer royal-gold ribbon (reads cleanly on both beige and dark navy)
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(198, 148, 32, ${(t * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.8 + t * 6.2;
          ctx.stroke();

          // Luminous inner champagne core
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(255, 232, 138, ${(t * 0.72).toFixed(3)})`;
          ctx.lineWidth = 0.4 + t * 2.4;
          ctx.stroke();
        }
      }

      if (points.length > 0) {
        rafId = requestAnimationFrame(renderTrail);
      } else {
        rafId = 0;
      }
    };

    const wakeTrail = () => {
      if (reduceMotion || !ctx || rafId) return;
      rafId = requestAnimationFrame(renderTrail);
    };

    sizeCanvas();
    window.addEventListener("resize", sizeCanvas, { passive: true });

    const syncTargetState = (target: HTMLElement | null) => {
      const inCard = !!target?.closest("[data-contact-card]");
      if (isInContactRef.current !== inCard) {
        isInContactRef.current = inCard;
        setIsInContact(inCard);
        if (inCard) clearTrail();
      }

      const pointerTarget = !!(
        target &&
        (target.closest(
          'a, button, [role="button"], input, select, textarea, [data-cursor="pointer"], .cursor-pointer',
        ) ||
          target.style.cursor === "pointer")
      );
      if (isPointerRef.current !== pointerTarget) {
        isPointerRef.current = pointerTarget;
        setIsPointer(pointerTarget);
      }

      const hideTrail = inCard || isOverForegroundElement(target);
      if (isTrailHiddenRef.current !== hideTrail) {
        isTrailHiddenRef.current = hideTrail;
        setIsTrailHidden(hideTrail);
        if (!hideTrail) {
          // Clear stale points so re-entering the background never draws a jump line
          points.length = 0;
        }
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const wasHidden = !isVisibleRef.current;
      posRef.current = { x: e.clientX, y: e.clientY };

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      syncTargetState(e.target as HTMLElement | null);

      if (wasHidden) {
        points.length = 0;
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      if (
        !reduceMotion &&
        !isInContactRef.current &&
        !isTrailHiddenRef.current
      ) {
        const tx = e.clientX + TRAIL_OFFSET_X;
        const ty = e.clientY + TRAIL_OFFSET_Y;
        const last = points[points.length - 1];
        if (!last || Math.hypot(tx - last.x, ty - last.y) >= 2) {
          points.push({ x: tx, y: ty, t: performance.now() });
          if (points.length > MAX_TRAIL_POINTS) {
            points.shift();
          }
        }
        wakeTrail();
      }
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp = () => setIsClicked(false);

    const handleMouseOver = (e: MouseEvent) => {
      syncTargetState(e.target as HTMLElement | null);
    };

    const handleMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
      clearTrail();
    };

    const handleMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    document.documentElement.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      clearTrail();
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("resize", sizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseover", handleMouseOver);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave,
      );
      document.documentElement.removeEventListener(
        "mouseenter",
        handleMouseEnter,
      );
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  const showCursor = isVisible && !isInContact;
  const showTrail = showCursor && !isTrailHidden;

  return (
    <>
      {/* Sleek Golden Light Ribbon Trail (background only, strictly behind cursor, PC only) */}
      <canvas
        ref={canvasRef}
        className={`hidden md:block fixed inset-0 w-full h-full pointer-events-none z-[9998] transition-opacity duration-150 ${
          showTrail ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Royal Golden Custom Cursor */}
      <div
        ref={cursorRef}
        className={`hidden md:block fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform transition-opacity duration-150 ${
          showCursor ? "opacity-100" : "opacity-0"
        }`}
        style={{
          transform: `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`,
        }}
        aria-hidden="true"
      >
        <svg
          width="26"
          height="29"
          viewBox="0 0 100 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="geometricPrecision"
          className="transition-transform duration-100 ease-out"
          style={{
            transform: isClicked
              ? "scale(0.88)"
              : isPointer
                ? "scale(1.12)"
                : "scale(1)",
            transformOrigin: "0 0",
            marginLeft: "-1.5px",
            marginTop: "-1.5px",
            filter: "drop-shadow(0 1px 4px rgba(212, 175, 55, 0.45))",
          }}
        >
          <defs>
            <linearGradient
              id="royal-gold-cursor"
              x1="10"
              y1="6"
              x2="72"
              y2="92"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFF6CC" />
              <stop offset="32%" stopColor="#F0CE6E" />
              <stop offset="70%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9A7218" />
            </linearGradient>
          </defs>
          {/* Outer royal navy edge for crisp contrast on both light beige and dark navy */}
          <path
            d="M 8 8 L 74 62 C 50 62, 30 67, 8 94 Z"
            fill="url(#royal-gold-cursor)"
            stroke="#071746"
            strokeWidth="7"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Subtle inner champagne sheen along the leading edge */}
          <path
            d="M 16 21 L 58 55"
            stroke="#FFF9DE"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>
    </>
  );
}
