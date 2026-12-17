import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { User, Mail, MessageSquare, MapPin, ExternalLink } from "lucide-react";
import { FaInstagram, FaLinkedinIn, FaWhatsapp, FaFacebookF } from "react-icons/fa6";

import ggscLogo from "../assets/icons/GGSC.png";
import iemUemLogo from "../assets/icons/iem-uem.webp";

/* ------------------------------------------------------------------ */
/*  CONFIG – edit these, nothing else needs touching                   */
/* ------------------------------------------------------------------ */
const env = import.meta.env;

const FORMSPREE_ID: string = env.VITE_FORMSPREE_ID ?? "";
const MAPS_KEY: string = env.VITE_GOOGLE_MAPS_API_KEY ?? "";

// Search text Google resolves to the campus listing. Confirm it on Google Maps
// and, for an exact pin, swap in the place_id (see notes).
const MAP_QUERY = "University of Engineering and Management, Kolkata";
const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;

const CONTACT = {
  location: ["UEMK Campus,", "Kolkata, West Bengal"],
  email: "ggscuemk@gmail.com", // taken from your existing contact.tsx; mockup said ggsc@uem.edu.in
};

// Same four networks as the footer. Leave a URL empty and that icon shows greyed out instead of linking nowhere.
// Same four networks and the same left-to-right order as the footer. Edit the links here (or set VITE_SOCIAL_* in .env).
const SOCIALS = [
  { label: "WhatsApp", url: env.VITE_SOCIAL_WHATSAPP ?? "https://chat.whatsapp.com/ImdIqwRXTdcHxy0LirVSQQ", Icon: FaWhatsapp },
  { label: "Instagram", url: env.VITE_SOCIAL_INSTAGRAM ?? "https://www.instagram.com/ggsc_uemk", Icon: FaInstagram },
  { label: "LinkedIn", url: env.VITE_SOCIAL_LINKEDIN ?? "https://www.linkedin.com/in/ggsc-uemk/", Icon: FaLinkedinIn },
  { label: "Facebook", url: env.VITE_SOCIAL_FACEBOOK ?? "https://www.facebook.com/ggscuemk/?rdid=WxDF6bcnUr0XQm9B", Icon: FaFacebookF },
];


/* ------------------------------------------------------------------ */
/*  Palette + shared styles                                            */
/* ------------------------------------------------------------------ */
const C = {
  cream: "#F4E8CE",
  gold: "#E8D3A5",
  metal: "#C69B55",
};
const serif = { fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" };
const glass = {
  background: "linear-gradient(160deg, rgba(11,31,89,0.62), rgba(20,45,104,0.42))",
  border: "1px solid rgba(244,232,206,0.35)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.12), 0 0 28px rgba(198,155,85,0.22), 0 18px 40px rgba(7,23,70,0.5)",
} as const;
const hoverGlow =
  "inset 0 1px 0 rgba(255,255,255,0.18), 0 0 46px rgba(232,211,165,0.38), 0 24px 48px rgba(7,23,70,0.55)";

/* ------------------------------------------------------------------ */
/*  Gold cursor (Contact section only)                                 */
/*  A real CSS cursor image (not a page element), so screen sharing    */
/*  and recordings capture it. Colours: gold fill, white border,       */
/*  thin navy outer edge so it also shows on the light map.            */
/* ------------------------------------------------------------------ */
const CURSOR_FILL = "#E8D3A5";
const CURSOR_BORDER = "#FFFFFF";
const CURSOR_EDGE = "#071746";
const ARROW_PATH = "M3 2 L3 22 L8.5 17.2 L12.6 26 L16.2 24.4 L12.2 15.8 L19.5 15.5 Z";
const IBEAM_PATH = "M11 5 H21 M16 5 V27 M11 27 H21";
const svgCursor = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>${body}</svg>`
  )}")`;
const CURSOR_ARROW =
  svgCursor(
    `<path d='${ARROW_PATH}' fill='${CURSOR_FILL}' stroke='${CURSOR_EDGE}' stroke-width='3.6' stroke-linejoin='round'/>` +
      `<path d='${ARROW_PATH}' fill='${CURSOR_FILL}' stroke='${CURSOR_BORDER}' stroke-width='1.5' stroke-linejoin='round'/>`
  ) + " 3 2, auto";
const CURSOR_TEXT =
  svgCursor(
    `<path d='${IBEAM_PATH}' fill='none' stroke='${CURSOR_EDGE}' stroke-width='5' stroke-linecap='round'/>` +
      `<path d='${IBEAM_PATH}' fill='none' stroke='${CURSOR_BORDER}' stroke-width='3' stroke-linecap='round'/>` +
      `<path d='${IBEAM_PATH}' fill='none' stroke='${CURSOR_FILL}' stroke-width='1.4' stroke-linecap='round'/>`
  ) + " 16 16, text";
const CURSOR_CSS =
  `#contact, #contact * { cursor: ${CURSOR_ARROW} !important; }` +
  `#contact input, #contact textarea { cursor: ${CURSOR_TEXT} !important; }`;

/* ------------------------------------------------------------------ */
/*  Decorative pieces                                                  */
/* ------------------------------------------------------------------ */
function Starburst({ size, className = "", style }: { size: number; className?: string; style?: React.CSSProperties }) {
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

// The ring itself only sways a few degrees (so it can never sweep across the heading).
// The "orbiting" feel comes from a small glowing dot that travels around the ring.
function Orbit({
  className,
  viewBox,
  rx,
  ry,
  tilt,
  duration,
  dotSeconds,
  active,
}: {
  className: string;
  viewBox: string;
  rx: number;
  ry: number;
  tilt: number;
  duration: number;
  dotSeconds: number;
  active: boolean;
}) {
  const [, , w, h] = viewBox.split(" ").map(Number);
  const steps = 48;
  const lefts: string[] = [];
  const tops: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    lefts.push(`${50 + (rx / w) * 100 * Math.cos(a)}%`);
    tops.push(`${50 + (ry / h) * 100 * Math.sin(a)}%`);
  }
  return (
    <motion.div
      aria-hidden="true"
      className={`relative pointer-events-none ${className}`}
      style={{ aspectRatio: `${w} / ${h}`, rotate: tilt, willChange: "transform" }}
      animate={active ? { rotate: [tilt - 2, tilt + 2, tilt - 2] } : undefined}
      transition={{ duration, ease: "easeInOut", repeat: Infinity }}
    >
      <svg viewBox={viewBox} className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="none">
        <ellipse cx={w / 2} cy={h / 2} rx={rx} ry={ry} stroke={C.metal} strokeWidth="1" opacity="0.7" vectorEffect="non-scaling-stroke" />
      </svg>
      <motion.span
        className="absolute -ml-1 -mt-1 h-2 w-2 rounded-full"
        style={{ left: lefts[0], top: tops[0], background: C.cream, boxShadow: `0 0 10px 2px ${C.gold}` }}
        animate={active ? { left: lefts, top: tops } : undefined}
        transition={{ duration: dotSeconds, ease: "linear", repeat: Infinity }}
      />
    </motion.div>
  );
}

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
        <linearGradient id="crestGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
          <stop offset="0" stopColor={C.metal} />
          <stop offset="0.5" stopColor={C.cream} />
          <stop offset="1" stopColor={C.metal} />
        </linearGradient>
      </defs>
      <path d={`${crest} L1440 131 L0 131 Z`} fill="#071746" />
      <path d={inner} fill="none" stroke="url(#crestGold)" strokeWidth="1" opacity="0.6" />
      <path d={crest} fill="none" stroke={C.metal} strokeWidth="2" />
      {Array.from({ length: bumps + 1 }, (_, i) => (
        <circle key={i} cx={i * 120} cy={70} r={3} fill={C.gold} />
      ))}
      <circle cx={720} cy={70} r={19} fill="#071746" stroke="url(#crestGold)" strokeWidth="1.5" />
      <g transform="translate(720 70) scale(0.26) translate(-50 -50)">
        <path d="M50 0 L55 42 L100 50 L55 58 L50 100 L45 58 L0 50 L45 42 Z" fill={C.cream} />
      </g>
    </svg>
  );
}

function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${C.metal})` }} />
      <Starburst size={14} />
      <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${C.metal})` }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */
type Status = "idle" | "sending" | "success" | "error";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldBase =
  "w-full rounded-xl text-[17px] bg-[rgba(244,232,206,0.09)] border border-[rgba(198,155,85,0.55)] text-white placeholder:text-[#E8D3A5]/70 " +
  "outline-none transition-all duration-300 focus:border-[#E8D3A5] focus:shadow-[0_0_0_3px_rgba(232,211,165,0.18),0_0_18px_rgba(232,211,165,0.25)]";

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
    <div className={grow ? "flex flex-col flex-1 min-h-[110px] lg:min-h-[64px]" : undefined}>
      <div className={`relative ${grow ? "flex-1" : ""}`}>
        <span className="absolute left-4 top-3 z-10 text-[#F4E8CE] pointer-events-none">{icon}</span>
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 pl-1 text-sm text-[#E8D3A5]" style={serif}>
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
    else if (!EMAIL_RE.test(email)) next.email = "Enter a valid email, like name@example.com.";
    if (!message) next.message = "Write a message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    if (!FORMSPREE_ID) {
      setStatus("error");
      setFeedback("The form isn't connected yet. Set VITE_FORMSPREE_ID, or email us directly.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("success");
      setFeedback("Message sent. We'll get back to you soon.");
    } catch {
      setStatus("error");
      setFeedback("Couldn't send your message. Try again, or email us directly.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col flex-1 gap-3 lg:gap-[1.4vh]">
      <Field id="name" icon={<User size={20} />} error={errors.name}>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Name"
          aria-label="Name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={`${fieldBase} h-11 lg:h-[clamp(2.4rem,5.8vh,3rem)] pl-12 pr-4`}
          style={serif}
        />
      </Field>
      <Field id="email" icon={<Mail size={20} />} error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email Address"
          aria-label="Email address"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={`${fieldBase} h-11 lg:h-[clamp(2.4rem,5.8vh,3rem)] pl-12 pr-4`}
          style={serif}
        />
      </Field>
      <Field id="message" icon={<MessageSquare size={20} />} error={errors.message} grow>
        <textarea
          id="message"
          name="message"
          rows={3}
          placeholder="Your Message..."
          aria-label="Your message"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`${fieldBase} absolute inset-0 z-0 pl-12 pr-4 py-2.5 resize-none`}
          style={serif}
        />
      </Field>

      <motion.button
        type="submit"
        disabled={status === "sending"}
        whileHover={{ y: -2, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.3 }}
        className="mt-1 mx-auto w-full max-w-sm rounded-full py-2.5 lg:py-[1.3vh] text-[17px] lg:text-[19px] font-semibold text-[#071746] disabled:opacity-70 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#E8D3A5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F59]"
        style={{
          ...serif,
          background: `linear-gradient(180deg, ${C.cream}, ${C.gold})`,
          boxShadow: "0 6px 22px rgba(198,155,85,0.4), inset 0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </motion.button>

      <p
        role="status"
        aria-live="polite"
        className={`text-center text-sm empty:hidden ${status === "error" ? "text-[#E8D3A5]" : "text-[#F4E8CE]"}`}
      >
        {feedback}
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/*  Map + info + socials                                               */
/* ------------------------------------------------------------------ */
function CampusMap() {
  // With a key: official Maps Embed API. Without: Google's keyless embed, so the map still works in dev.
  const src = MAPS_KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${MAPS_KEY}&q=${encodeURIComponent(MAP_QUERY)}&maptype=satellite`
    : `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;
  return (
    <div className="relative h-52 overflow-hidden rounded-2xl border border-[rgba(198,155,85,0.5)] sm:h-64 lg:h-[clamp(130px,25vh,250px)] lg:flex-none">
      <iframe
        title="Map showing the University of Engineering & Management, Kolkata"
        src={src}
        className="absolute inset-0 h-full w-full border-0"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

function InfoGroup({ icon, lines }: { icon: ReactNode; lines: string[] }) {
  return (
    <div className="flex items-center gap-2 px-1 xl:px-2 text-[#F4E8CE] text-sm sm:text-[15px] leading-snug xl:whitespace-nowrap" style={serif}>
      <span className="shrink-0">{icon}</span>
      <div className="break-words min-w-0">
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
    </div>
  );
}

function Socials() {
  const rule = (dir: number) => (
    <span
      className="h-px flex-1"
      style={{ background: `linear-gradient(${dir}deg, transparent, ${C.metal})` }}
      aria-hidden="true"
    />
  );
  const btn =
    "grid place-items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full border text-[#F4E8CE] text-xl transition-all duration-300";
  return (
    <div className="flex items-center gap-4 mt-3 lg:mt-[1.6vh]">
      {rule(90)}
      <ul className="flex items-center gap-3 sm:gap-4">
        {SOCIALS.map(({ label, url, Icon }) => (
          <li key={label}>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GGSC on ${label}`}
                className={`${btn} border-[#E8D3A5]/80 hover:scale-110 hover:bg-[rgba(244,232,206,0.16)] hover:shadow-[0_0_18px_rgba(232,211,165,0.55)] hover:border-[#E8D3A5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8D3A5]`}
              >
                <Icon />
              </a>
            ) : (
              <span
                aria-label={`${label} link not set`}
                title={`${label} link not set`}
                className={`${btn} border-[#E8D3A5]/30 opacity-40 cursor-not-allowed`}
              >
                <Icon />
              </span>
            )}
          </li>
        ))}
      </ul>
      {rule(270)}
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
      show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2 * (i + 1) } },
    },
    initial: reduce ? false : "hidden",
    whileInView: reduce ? undefined : "show",
    viewport: { once: false, amount: 0.15 },
    whileHover: reduce ? undefined : { y: -6, boxShadow: hoverGlow, transition: { duration: 0.3 } },
  });

  return (
    <>
      <CrestDivider />
    <div
      ref={wrapRef}
      className="relative flow-root -mt-px"
      style={{ background: "linear-gradient(180deg, #071746 0%, #0B1F59 55%, #142D68 100%)" }}
    >
      <section
        id="contact"
        className="relative flex flex-col w-full min-h-screen overflow-hidden px-4 sm:px-8 pt-6 pb-10 lg:pt-[3vh] lg:pb-[3vh] text-[#F4E8CE]"
      >
        {/* Loads the font from inside this file, so index.html stays untouched */}
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500&display=swap');${CURSOR_CSS}`}</style>

        {/* ---------- background decorations ---------- */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {/* starry texture: static layer everywhere */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(1px 1px at 20px 30px, #F4E8CE 50%, transparent 51%), radial-gradient(1px 1px at 90px 80px, #E8D3A5 50%, transparent 51%), radial-gradient(1.5px 1.5px at 150px 20px, #F4E8CE 50%, transparent 51%)",
              backgroundSize: "180px 140px",
            }}
          />

          {/* shimmering starfield: only the top part of the section, so the blurred cards never sit under it */}
          <motion.div
            className="absolute inset-x-0 top-0 h-[28%]"
            style={{
              backgroundImage:
                "radial-gradient(1.5px 1.5px at 40px 60px, #F4E8CE 50%, transparent 51%), radial-gradient(1px 1px at 130px 20px, #E8D3A5 50%, transparent 51%), radial-gradient(1.5px 1.5px at 210px 90px, #F4E8CE 50%, transparent 51%)",
              backgroundSize: "240px 120px",
            }}
            initial={{ opacity: 0.3 }}
            animate={active ? { opacity: [0.3, 0.8, 0.3] } : undefined}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* small orbital ring, top-right (wide screens only) */}
          <div className="absolute top-4 -right-16 w-[420px] hidden xl:block">
            <Orbit className="w-full" viewBox="0 0 420 170" rx={206} ry={66} tilt={-12} duration={24} dotSeconds={22} active={active} />
          </div>

          {/* celestial compass, bottom-left */}
          <svg
            className="absolute -bottom-24 -left-24 w-72 hidden md:block opacity-70"
            viewBox="0 0 200 200"
            fill="none"
            stroke={C.metal}
          >
            <circle cx="100" cy="100" r="96" strokeWidth="0.8" />
            <circle cx="100" cy="100" r="72" strokeWidth="0.8" strokeDasharray="2 5" />
            <circle cx="100" cy="100" r="48" strokeWidth="0.8" />
            <path d="M100 4V196M4 100H196" strokeWidth="0.8" />
          </svg>

          {/* starbursts */}
          <Starburst size={120} className="absolute top-[22%] right-[5%] hidden lg:block opacity-95 drop-shadow-[0_0_14px_rgba(232,211,165,0.6)]" />
          <Starburst size={64} className="absolute bottom-6 left-[3%] hidden md:block opacity-95" />
          {STARS.map((st, i) => (
            <motion.span
              key={i}
              className="absolute"
              style={{ top: st.t, left: st.l }}
              animate={active ? { opacity: [0.25, 1, 0.25] } : undefined}
              transition={{ duration: st.d, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
            >
              <Starburst size={st.s} />
            </motion.span>
          ))}
        </div>

        {/* ---------- content ---------- */}
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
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
            {/* Big ring: centred on the header and sized to enclose the whole block (capsule → subtitle),
                so it passes around the text and never through it. It only sways a couple of degrees. */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 z-0 hidden md:block w-[1160px] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ height: "calc(100% + 160px)" }}
            >
              <Orbit className="h-full w-full" viewBox="0 0 100 100" rx={49.8} ry={49.8} tilt={-4} duration={26} dotSeconds={30} active={active} />
            </div>

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-4">
                <img src={ggscLogo} alt="GGSC logo" className="h-10 w-auto sm:h-12" draggable={false} />
                <div
                  className="inline-flex items-center rounded-full border px-4 py-0.5 text-[15px] tracking-wide sm:px-5"
                  style={{ ...serif, borderColor: C.gold, color: C.cream }}
                >
                  GGSC UEMK
                </div>
                <span className="inline-flex h-10 items-center rounded-xl border border-[#E8D3A5]/70 bg-white px-1.5 py-1 shadow-[0_0_14px_rgba(232,211,165,0.25)] sm:h-12 sm:px-2">
                  <img src={iemUemLogo} alt="IEM and UEM logos" className="h-full w-auto mix-blend-multiply" draggable={false} />
                </span>
              </div>

              <h2
                className="mt-2 text-6xl sm:text-7xl md:text-8xl lg:text-[length:clamp(3rem,10.5vh,6rem)] font-medium italic leading-none"
                style={{
                  ...serif,
                  color: C.cream,
                  textShadow: "0 0 24px rgba(232,211,165,0.35)",
                }}
              >
                Contact Us
              </h2>

              <Divider className="mx-auto mt-2 lg:mt-[1vh] max-w-md" />

              <p className="mt-2 lg:mt-[1vh] text-[17px] sm:text-xl lg:text-[length:clamp(.95rem,2.7vh,1.4rem)] italic leading-snug" style={{ ...serif, color: C.gold }}>
                Have a question, idea, or just want to say hi?
                <br />
                We'd love to hear from you.
              </p>
            </div>
          </motion.header>

        <div className="mt-5 lg:mt-[3vh] grid grid-cols-[minmax(0,1fr)] gap-5 lg:gap-6 lg:grid-cols-[0.85fr_1.15fr] items-stretch">
          {/* left card */}
          <motion.div {...card(0)} className="flex min-w-0 flex-col rounded-[28px] p-5 sm:p-6 lg:p-[clamp(1rem,2.6vh,2rem)]" style={glass}>
            <h3 className="mb-3 lg:mb-[1.8vh] flex items-center gap-3 text-[1.6rem] sm:text-[2rem] lg:text-[length:clamp(1.4rem,4vh,2.05rem)]" style={{ ...serif, color: C.cream }}>
              <span className="italic">Get in touch</span>
              <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${C.metal}, transparent)` }} aria-hidden="true" />
            </h3>
            <ContactForm />
          </motion.div>

          {/* right card */}
          <motion.div {...card(1)} className="flex min-w-0 flex-col rounded-[28px] p-5 sm:p-6 lg:p-[clamp(1rem,2.6vh,2rem)]" style={glass}>
            <div className="mb-3 lg:mb-[1.5vh] flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-3 text-[1.6rem] sm:text-[2rem] lg:text-[length:clamp(1.4rem,4vh,2.05rem)]" style={{ ...serif, color: C.cream }}>
                <span className="italic">Find us at UEMK</span>
              </h3>
              <a
                href={MAPS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D3A5]/70 px-4 py-1 text-[15px] text-[#F4E8CE] transition-all duration-300 hover:bg-[rgba(244,232,206,0.14)] hover:shadow-[0_0_14px_rgba(232,211,165,0.4)]"
                style={serif}
              >
                View on Google Maps <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>

            <CampusMap />

            <div className="mt-3 lg:mt-[1.6vh] grid gap-3 md:grid-cols-2 xl:grid-cols-[auto_auto_auto] xl:justify-between items-center">
              <InfoGroup icon={<MapPin size={20} />} lines={CONTACT.location} />
              <span className="hidden xl:block h-10 w-px bg-[#C69B55]/70" aria-hidden="true" />
              <InfoGroup icon={<Mail size={20} />} lines={[CONTACT.email]} />
            </div>

            <Socials />
          </motion.div>
        </div>
      </div>
    </section>
    </div>
    </>
  );
}