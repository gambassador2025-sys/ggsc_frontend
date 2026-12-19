import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { User, Mail, MessageSquare, MapPin, ExternalLink } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import ggscLogo from "../assets/icons/GGSC.webp";
import iemLogo from "../assets/icons/IEM.webp";
import uemLogo from "../assets/icons/UEM.webp";

/* ------------------------------------------------------------------ */
/*  CONFIG - edit these, nothing else needs touching                   */
/* ------------------------------------------------------------------ */
const env = import.meta.env;

const FORMSPREE_ID: string = env.VITE_FORMSPREE_ID ?? "";

// Exact UEM Kolkata coordinates & Google Maps directions link.
const UEMK_COORDS: [number, number] = [22.5599202, 88.4899014];
const MAPS_LINK =
  "https://maps.google.com/?q=University+of+Engineering+%26+Management+UEM+Kolkata";

const CONTACT = {
  location: ["UEMK Campus, Kolkata, West Bengal"],
  email: "ggscuemk@gmail.com", // taken from your existing contact.tsx; mockup said ggsc@uem.edu.in
};

/* ------------------------------------------------------------------ */
/*  Palette + shared styles                                            */
/* ------------------------------------------------------------------ */
const C = {
  cream: "#F5F2EB",
  gold: "#F5F2EB",
  metal: "#D8D1C6",
};
const serif = {
  fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
};
const glass = {
  background:
    "linear-gradient(160deg, rgba(11,31,89,0.62), rgba(20,45,104,0.42))",
  border: "1px solid rgba(245,242,235,0.35)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.12), 0 18px 40px rgba(7,23,70,0.5)",
} as const;
const hoverGlow =
  "inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 48px rgba(7,23,70,0.55)";

/* ------------------------------------------------------------------ */
/*  Gold cursor (Contact section only)                                 */
/*  A real CSS cursor image (not a page element), so screen sharing    */
/*  and recordings capture it. Colours: gold fill, white border,       */
/*  thin navy outer edge so it also shows on the light map.            */
/* ------------------------------------------------------------------ */
const CURSOR_FILL = "#F5F2EB";
const CURSOR_BORDER = "#FFFFFF";
const CURSOR_EDGE = "#071746";
const ARROW_PATH =
  "M3 2 L3 22 L8.5 17.2 L12.6 26 L16.2 24.4 L12.2 15.8 L19.5 15.5 Z";
const IBEAM_PATH = "M11 5 H21 M16 5 V27 M11 27 H21";
const svgCursor = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>${body}</svg>`,
  )}")`;
const CURSOR_ARROW =
  svgCursor(
    `<path d='${ARROW_PATH}' fill='${CURSOR_FILL}' stroke='${CURSOR_EDGE}' stroke-width='3.6' stroke-linejoin='round'/>` +
      `<path d='${ARROW_PATH}' fill='${CURSOR_FILL}' stroke='${CURSOR_BORDER}' stroke-width='1.5' stroke-linejoin='round'/>`,
  ) + " 3 2, auto";
const CURSOR_TEXT =
  svgCursor(
    `<path d='${IBEAM_PATH}' fill='none' stroke='${CURSOR_EDGE}' stroke-width='5' stroke-linecap='round'/>` +
      `<path d='${IBEAM_PATH}' fill='none' stroke='${CURSOR_BORDER}' stroke-width='3' stroke-linecap='round'/>` +
      `<path d='${IBEAM_PATH}' fill='none' stroke='${CURSOR_FILL}' stroke-width='1.4' stroke-linecap='round'/>`,
  ) + " 16 16, text";
const CURSOR_CSS =
  `@media (hover: hover) and (pointer: fine) and (min-width: 768px) {` +
  `#contact [data-contact-card], #contact [data-contact-card] * { cursor: ${CURSOR_ARROW} !important; }` +
  `#contact [data-contact-card] input, #contact [data-contact-card] textarea { cursor: ${CURSOR_TEXT} !important; }` +
  `}`;

/* ------------------------------------------------------------------ */
/*  Decorative pieces                                                  */
/* ------------------------------------------------------------------ */
function Starburst({
  size,
  className = "",
  style,
}: {
  size: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sbGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.cream} />
          <stop offset="1" stopColor={C.metal} />
        </linearGradient>
      </defs>
      <path
        d="M50 0 L55 42 L100 50 L55 58 L50 100 L45 58 L0 50 L45 42 Z"
        fill="url(#sbGold)"
      />
    </svg>
  );
}

// Twinkling stars live above/beside the cards, so the blurred glass never has to re-draw behind them.
const STARS = [
  { t: "3%", l: "4%", s: 18, d: 3 },
  { t: "20%", l: "2%", s: 24, d: 2.5 },
  { t: "7%", l: "23%", s: 16, d: 3.5 },
  { t: "6%", l: "77%", s: 18, d: 2.8 },
  { t: "24%", l: "96%", s: 22, d: 3.2 },
];

/* Royal celestial crest: scalloped midnight-navy edge, double gold line, gold "pearls" and a star medallion.
   Drawn in SVG, so it stays crisp at any width and adds no image to download. */
function CrestDivider() {
  const bumps = 12;
  const crest = "M0 70" + " a60 30 0 0 1 120 0".repeat(bumps);
  const inner = "M0 80" + " a60 30 0 0 1 120 0".repeat(bumps);
  return (
    <svg
      viewBox="0 0 1440 130"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className="block w-full select-none pointer-events-none"
      style={{ height: "clamp(56px, 8vw, 130px)" }}
    >
      <defs>
        <linearGradient
          id="crestGold"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="1440"
          y2="0"
        >
          <stop offset="0" stopColor={C.metal} />
          <stop offset="0.5" stopColor={C.cream} />
          <stop offset="1" stopColor={C.metal} />
        </linearGradient>
      </defs>
      <path d={`${crest} L1440 131 L0 131 Z`} fill="#071746" />
      <path
        d={inner}
        fill="none"
        stroke="url(#crestGold)"
        strokeWidth="1"
        opacity="0.6"
      />
      <path d={crest} fill="none" stroke={C.metal} strokeWidth="2" />
      {Array.from({ length: bumps + 1 }, (_, i) => (
        <circle key={i} cx={i * 120} cy={70} r={3} fill={C.gold} />
      ))}
      <circle
        cx={720}
        cy={70}
        r={19}
        fill="#071746"
        stroke="url(#crestGold)"
        strokeWidth="1.5"
      />
      <g transform="translate(720 70) scale(0.26) translate(-50 -50)">
        <path
          d="M50 0 L55 42 L100 50 L55 58 L50 100 L45 58 L0 50 L45 42 Z"
          fill={C.cream}
        />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */
type Status = "idle" | "sending" | "success" | "error";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldBase =
  "w-full rounded-xl text-[15px] bg-[rgba(245,242,235,0.09)] border border-[rgba(216,209,198,0.55)] text-white placeholder:text-[#F5F2EB]/70 " +
  "outline-none transition-all duration-300 focus:border-[#F5F2EB] focus:shadow-[0_0_0_3px_rgba(245,242,235,0.18),0_0_18px_rgba(245,242,235,0.25)]";

function Field({
  id,
  icon,
  error,
  grow,
  children,
}: {
  id: string;
  icon: ReactNode;
  error?: string;
  grow?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={
        grow ? "flex flex-col flex-1 min-h-[88px] lg:min-h-[56px]" : undefined
      }
    >
      <div className={`relative ${grow ? "flex-1" : ""}`}>
        <span className="absolute left-3.5 top-2.5 z-10 text-[#F5F2EB] pointer-events-none">
          {icon}
        </span>
        {children}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 pl-1 text-sm text-[#F5F2EB]"
          style={serif}
        >
          {error}
        </p>
      )}
    </div>
  );
}

function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const next: Record<string, string> = {};
    if (!name) next.name = "Enter your name.";
    if (!email) next.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email))
      next.email = "Enter a valid email, like name@example.com.";
    if (!message) next.message = "Write a message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    if (!FORMSPREE_ID) {
      setStatus("error");
      setFeedback(
        "The form isn't connected yet. Set VITE_FORMSPREE_ID, or email us directly.",
      );
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("success");
      setFeedback("Message sent. We'll get back to you soon.");
    } catch {
      setStatus("error");
      setFeedback(
        "Couldn't send your message. Try again, or email us directly.",
      );
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col flex-1 gap-2.5 lg:gap-3"
    >
      <Field id="name" icon={<User size={17} />} error={errors.name}>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Name"
          aria-label="Name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={`${fieldBase} h-10 lg:h-[clamp(2.1rem,4.8vh,2.6rem)] pl-10 pr-4`}
          style={serif}
        />
      </Field>
      <Field id="email" icon={<Mail size={17} />} error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email Address"
          aria-label="Email address"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={`${fieldBase} h-10 lg:h-[clamp(2.1rem,4.8vh,2.6rem)] pl-10 pr-4`}
          style={serif}
        />
      </Field>
      <Field
        id="message"
        icon={<MessageSquare size={17} />}
        error={errors.message}
        grow
      >
        <textarea
          id="message"
          name="message"
          rows={2}
          placeholder="Your Message..."
          aria-label="Your message"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`${fieldBase} absolute inset-0 z-0 pl-10 pr-4 py-2 resize-none`}
          style={serif}
        />
      </Field>

      <motion.button
        type="submit"
        disabled={status === "sending"}
        whileHover={{ y: -2, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.3 }}
        className="mt-1 mx-auto w-full max-w-xs rounded-full py-2 lg:py-[1vh] text-[15px] lg:text-[16px] font-semibold text-[#071746] disabled:opacity-70 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#F5F2EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F59]"
        style={{
          ...serif,
          background: `linear-gradient(180deg, ${C.cream}, ${C.gold})`,
          boxShadow:
            "0 6px 22px rgba(216,209,198,0.4), inset 0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </motion.button>

      <p
        role="status"
        aria-live="polite"
        className={`text-center text-sm empty:hidden ${status === "error" ? "text-[#F5F2EB]" : "text-[#F5F2EB]"}`}
      >
        {feedback}
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/*  Map + info + socials                                               */
/* ------------------------------------------------------------------ */
const LEAFLET_CSS =
  `.uemk-leaflet.leaflet-container{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#e8ecef;}` +
  `.uemk-leaflet .leaflet-control-zoom{border:1px solid rgba(11,31,89,0.22)!important;border-radius:8px!important;overflow:hidden;box-shadow:0 2px 8px rgba(7,23,70,0.18)!important;}` +
  `.uemk-leaflet .leaflet-control-zoom a{width:28px!important;height:28px!important;line-height:28px!important;font-size:16px!important;color:#0b1f59!important;background:rgba(255,255,255,0.95)!important;font-family:system-ui,sans-serif!important;}` +
  `.uemk-leaflet .leaflet-control-zoom a:hover{background:#f5f2eb!important;}` +
  `.uemk-leaflet .leaflet-control-attribution{font-size:9px!important;line-height:1.25!important;background:rgba(255,255,255,0.82)!important;color:#334155!important;padding:2px 6px!important;border-top-left-radius:6px;font-family:system-ui,sans-serif!important;}` +
  `.uemk-leaflet .leaflet-control-attribution a{color:#0b1f59!important;font-family:system-ui,sans-serif!important;}` +
  `.uemk-leaflet .leaflet-popup-content-wrapper{border-radius:10px;font-family:system-ui,sans-serif!important;}` +
  `.uemk-leaflet .leaflet-popup-content{margin:10px 12px;font-family:system-ui,sans-serif!important;}` +
  `.uemk-leaflet .leaflet-popup-content *{font-family:system-ui,sans-serif!important;}` +
  `.uemk-leaflet .leaflet-marker-icon{background:transparent;border:0;}`;

const PIN_ICON = L.divIcon({
  className: "uemk-map-pin",
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40" style="display:block;filter:drop-shadow(0 3px 5px rgba(7,23,70,0.45))"><path d="M16 1C8.27 1 2 7.27 2 15c0 10.5 14 23.5 14 23.5S30 25.5 30 15C30 7.27 23.73 1 16 1z" fill="#EA4335" stroke="#FFFFFF" stroke-width="2"/><circle cx="16" cy="14.5" r="5.5" fill="#FFFFFF"/></svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 38],
  popupAnchor: [0, -34],
});

function CampusMap() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: UEMK_COORDS,
      zoom: 16,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(UEMK_COORDS, { icon: PIN_ICON }).addTo(map);
    marker.bindPopup(
      `<div style="line-height:1.35;color:#0A1623;min-width:170px">` +
        `<strong style="font-size:13px;display:block">UEM Kolkata</strong>` +
        `<span style="font-size:11px;color:#475569;display:block;margin-top:2px">Action Area III, New Town, Kolkata</span>` +
        `<a href="${MAPS_LINK}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:600;color:#0B1F59;text-decoration:underline">Open in Google Maps ↗</a>` +
        `</div>`,
    );

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    const timer = window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      map.remove();
    };
  }, []);

  return (
    <div className="relative z-10 isolate w-full shrink-0 h-44 overflow-hidden rounded-xl border border-[rgba(216,209,198,0.5)] bg-[#e8ecef] pointer-events-auto sm:h-48 lg:h-[clamp(110px,20vh,200px)]">
      <div
        ref={containerRef}
        className="uemk-leaflet h-full w-full"
        aria-label="Interactive map showing the University of Engineering & Management, Kolkata"
      />
    </div>
  );
}

function InfoGroup({ icon, lines }: { icon: ReactNode; lines: string[] }) {
  return (
    <div
      className="flex items-center gap-2 px-1 xl:px-2 text-[#F5F2EB] text-xs sm:text-sm leading-snug xl:whitespace-nowrap"
      style={serif}
    >
      <span className="shrink-0">{icon}</span>
      <div className="break-words min-w-0">
        {lines.map((l, i) => (
          <span
            key={l}
            className={`inline md:block ${i < lines.length - 1 ? "mr-1 md:mr-0" : ""}`}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */
export default function Contact() {
  const reduce = !!useReducedMotion();
  // Animations only run while the section is on screen, which keeps the rest of the page smooth.
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { margin: "200px 0px" });
  const active = inView && !reduce;

  const card = (i: number) => ({
    variants: {
      hidden: { opacity: 0, y: 40, transition: { duration: 0.35 } },
      show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, delay: 0.2 * (i + 1) },
      },
    },
    initial: reduce ? false : "hidden",
    whileInView: reduce ? undefined : "show",
    viewport: { once: false, amount: 0.15 },
    whileHover: reduce
      ? undefined
      : { y: -6, boxShadow: hoverGlow, transition: { duration: 0.3 } },
  });

  return (
    <>
      <CrestDivider />
      <div
        ref={wrapRef}
        className="relative flow-root -mt-px"
        style={{
          background:
            "linear-gradient(180deg, #071746 0%, #0B1F59 55%, #142D68 100%)",
        }}
      >
        <section
          id="contact"
          className="relative z-30 -mt-14 sm:-mt-20 lg:-mt-28 flex flex-col w-full min-h-[80vh] overflow-hidden px-3 sm:px-6 pt-0 pb-12 sm:pb-16 lg:pb-20 text-[#F5F2EB]"
        >
          {/* Loads the font from inside this file, so index.html stays untouched */}
          <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500&display=swap');${CURSOR_CSS}${LEAFLET_CSS}`}</style>

          {/* ---------- background decorations ---------- */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            {/* starry texture: static layer everywhere */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(1px 1px at 20px 30px, #F5F2EB 50%, transparent 51%), radial-gradient(1px 1px at 90px 80px, #F5F2EB 50%, transparent 51%), radial-gradient(1.5px 1.5px at 150px 20px, #F5F2EB 50%, transparent 51%)",
                backgroundSize: "180px 140px",
              }}
            />

            {/* shimmering starfield: only the top part of the section, so the blurred cards never sit under it */}
            <motion.div
              className="absolute inset-x-0 top-0 h-[28%]"
              style={{
                backgroundImage:
                  "radial-gradient(1.5px 1.5px at 40px 60px, #F5F2EB 50%, transparent 51%), radial-gradient(1px 1px at 130px 20px, #F5F2EB 50%, transparent 51%), radial-gradient(1.5px 1.5px at 210px 90px, #F5F2EB 50%, transparent 51%)",
                backgroundSize: "240px 120px",
              }}
              initial={{ opacity: 0.3 }}
              animate={active ? { opacity: [0.3, 0.8, 0.3] } : undefined}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* starbursts */}
            {STARS.map((st, i) => (
              <motion.span
                key={i}
                className="absolute"
                style={{ top: st.t, left: st.l }}
                animate={active ? { opacity: [0.25, 1, 0.25] } : undefined}
                transition={{
                  duration: st.d,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.4,
                }}
              >
                <Starburst size={st.s} />
              </motion.span>
            ))}
          </div>

          {/* ---------- top corner logos ---------- */}
          <div className="relative z-10 flex items-center justify-between w-full pt-14 sm:pt-0">
            <img
              src={ggscLogo}
              alt="GGSC logo"
              loading="lazy"
              decoding="async"
              className="h-14 w-auto sm:h-20 md:h-[5.5rem]"
              draggable={false}
            />
            <div className="flex items-center gap-2.5 sm:gap-4">
              <img
                src={iemLogo}
                alt="IEM logo"
                loading="lazy"
                decoding="async"
                className="h-16 w-auto sm:h-[5.5rem] md:h-24"
                draggable={false}
              />
              <img
                src={uemLogo}
                alt="UEM logo"
                loading="lazy"
                decoding="async"
                className="h-16 w-auto sm:h-[5.5rem] md:h-24"
                draggable={false}
              />
            </div>
          </div>

          {/* ---------- content ---------- */}
          <div className="relative z-10 mx-auto mt-5 sm:-mt-6 flex w-full max-w-6xl flex-1 flex-col justify-center">
            <motion.header
              className="relative text-center"
              variants={{
                hidden: { opacity: 0, y: 24, transition: { duration: 0.35 } },
                show: { opacity: 1, y: 0, transition: { duration: 1 } },
              }}
              initial={reduce ? false : "hidden"}
              whileInView={reduce ? undefined : "show"}
              viewport={{ once: false, amount: 0.3 }}
            >
              <div className="relative z-10">
                <h2
                  className="text-5xl sm:text-6xl md:text-7xl lg:text-[length:clamp(2.6rem,8.5vh,4.8rem)] font-medium italic leading-none"
                  style={{
                    ...serif,
                    color: C.cream,
                    textShadow: "0 0 24px rgba(245,242,235,0.35)",
                  }}
                >
                  Contact Us
                </h2>

                <p
                  className="mt-2 lg:mt-[0.8vh] text-[15px] sm:text-lg lg:text-[length:clamp(.9rem,2.2vh,1.2rem)] italic leading-snug"
                  style={{ ...serif, color: C.gold }}
                >
                  Don't hesitate to reach us
                </p>
              </div>
            </motion.header>

            <div className="mt-8 sm:mt-5 lg:mt-[2.5vh] mx-auto w-full max-w-6xl grid grid-cols-[minmax(0,1fr)] gap-8 lg:gap-16 lg:grid-cols-[0.85fr_1.15fr] items-stretch">
              {/* left card */}
              <motion.div
                {...card(0)}
                data-contact-card=""
                className="flex min-w-0 flex-col rounded-2xl p-4 sm:p-5 lg:p-[clamp(0.85rem,2vh,1.4rem)]"
                style={glass}
              >
                <h3
                  className="mb-2.5 lg:mb-[1.4vh] flex items-center gap-3 text-xl sm:text-2xl lg:text-[length:clamp(1.2rem,3vh,1.6rem)]"
                  style={{ ...serif, color: C.cream }}
                >
                  <span className="italic">Get in touch</span>
                  <span
                    className="h-px flex-1"
                    style={{
                      background: `linear-gradient(90deg, ${C.metal}, transparent)`,
                    }}
                    aria-hidden="true"
                  />
                </h3>
                <ContactForm />
              </motion.div>

              {/* right card */}
              <motion.div
                {...card(1)}
                data-contact-card=""
                className="flex min-w-0 flex-col rounded-2xl p-4 sm:p-5 lg:p-[clamp(0.85rem,2vh,1.4rem)]"
                style={glass}
              >
                <div className="mb-2.5 lg:mb-[1.2vh] flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className="flex items-center gap-3 text-xl sm:text-2xl lg:text-[length:clamp(1.2rem,3vh,1.6rem)]"
                    style={{ ...serif, color: C.cream }}
                  >
                    <span className="italic">Find us at UEMK</span>
                  </h3>
                  <a
                    href={MAPS_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F2EB]/70 px-3 py-0.5 text-[13px] text-[#F5F2EB] transition-all duration-300 hover:bg-[rgba(245,242,235,0.14)] hover:shadow-[0_0_14px_rgba(245,242,235,0.4)]"
                    style={serif}
                  >
                    View on Google Maps{" "}
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </div>

                <CampusMap />

                <div className="mt-2.5 lg:mt-[1.4vh] grid gap-2.5 md:grid-cols-2 xl:grid-cols-[auto_auto_auto] xl:justify-between items-center">
                  <InfoGroup
                    icon={<MapPin size={17} />}
                    lines={CONTACT.location}
                  />
                  <span
                    className="hidden xl:block h-5 w-px bg-[#D8D1C6]/70"
                    aria-hidden="true"
                  />
                  <InfoGroup
                    icon={<Mail size={17} />}
                    lines={[CONTACT.email]}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
