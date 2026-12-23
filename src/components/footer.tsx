import { useRef, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, useReducedMotion } from "framer-motion";
import ggscLogo from "../assets/icons/GGSC.webp";
import FooterMascot from "./FooterMascot";

const FOOTER_STARS = [
  { t: "10%", l: "6%", s: 16, d: 3.1 },
  { t: "24%", l: "92%", s: 20, d: 2.7 },
  { t: "58%", l: "3%", s: 14, d: 3.4 },
  { t: "72%", l: "95%", s: 18, d: 2.9 },
];

function FooterStarburst({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="footerStarSilver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F5F2EB" />
          <stop offset="1" stopColor="#B8C2D4" />
        </linearGradient>
      </defs>
      <path
        d="M50 0 L55 42 L100 50 L55 58 L50 100 L45 58 L0 50 L45 42 Z"
        fill="url(#footerStarSilver)"
      />
    </svg>
  );
}

export default function Footer() {
  const navigate = useNavigate();
  const footerRef = useRef<HTMLElement>(null);
  const bannerRef = useRef<HTMLHeadingElement>(null);
  const inView = useInView(footerRef, { margin: "160px 0px" });
  const bannerInView = useInView(bannerRef, { amount: "some" });
  const reduce = !!useReducedMotion();
  const active = inView && !reduce;

  const bannerWords = ["GGSC", "UEMK"];
  const bannerText = bannerWords.join(" ");

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Events", path: "/events" },
    { name: "Team", path: "/team" },
    { name: "Gallery", path: "/gallery" },
    { name: "Reviews", path: "/reviews" },
    { name: "Contact", path: "/contact" },
  ];

  const socialLinks = [
    {
      name: "WhatsApp",
      href: "https://chat.whatsapp.com/ImdIqwRXTdcHxy0LirVSQQ",
      hoverBorder:
        "hover:border-[#4ADE80]/70 hover:text-[#4ADE80] hover:shadow-[0_0_16px_rgba(74,222,128,0.28)]",
      icon: (
        <svg
          className="w-5 h-5"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      ),
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/ggsc_uemk",
      hoverBorder:
        "hover:border-[#F472B6]/70 hover:text-[#F472B6] hover:shadow-[0_0_16px_rgba(244,114,182,0.28)]",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/ggsc-uemk",
      hoverBorder:
        "hover:border-[#60A5FA]/70 hover:text-[#60A5FA] hover:shadow-[0_0_16px_rgba(96,165,250,0.28)]",
      icon: (
        <svg
          className="w-5 h-5"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      ),
    },
    {
      name: "Facebook",
      href: "https://www.facebook.com/share/1Cd7Y97m99/",
      hoverBorder:
        "hover:border-[#93C5FD]/70 hover:text-[#93C5FD] hover:shadow-[0_0_16px_rgba(147,197,253,0.28)]",
      icon: (
        <svg
          className="w-5 h-5"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
  ];

  const handleLinkClick = (
    e: MouseEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer
      ref={footerRef}
      className="relative w-full overflow-x-clip text-[#F5F2EB] pt-10 sm:pt-14 pb-10 sm:pb-12 px-5 sm:px-10 lg:px-16 select-none -mt-px"
      style={{
        background:
          "linear-gradient(180deg, #142D68 0%, #0B1F59 55%, #071746 100%)",
      }}
    >
      {/* Nightly Starry Sky Decorations (synced with Contact section) */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(1px 1px at 20px 30px, #F5F2EB 50%, transparent 51%), radial-gradient(1px 1px at 90px 80px, #F5F2EB 50%, transparent 51%), radial-gradient(1.5px 1.5px at 150px 20px, #F5F2EB 50%, transparent 51%)",
            backgroundSize: "180px 140px",
          }}
        />

        {FOOTER_STARS.map((st, i) => (
          <motion.span
            key={i}
            className="absolute"
            style={{ top: st.t, left: st.l }}
            animate={active ? { opacity: [0.25, 0.95, 0.25] } : undefined}
            transition={{
              duration: st.d,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.45,
            }}
          >
            <FooterStarburst size={st.s} />
          </motion.span>
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Silvery Interactive Typography ("GGSC UEMK") First */}
        <div className="pt-6 sm:pt-10 pb-10 sm:pb-16 flex justify-center items-center">
          <h2
            ref={bannerRef}
            className="footer-banner font-black text-[clamp(2.6rem,14.5vw,11.5rem)] tracking-tight flex flex-row flex-nowrap whitespace-nowrap justify-center items-center gap-x-[0.3em] text-center cursor-default leading-none"
            aria-label={bannerText}
          >
            {bannerWords.map((word, wordIdx) => {
              const offset = bannerWords
                .slice(0, wordIdx)
                .reduce((sum, w) => sum + w.length, 0);

              return (
                <span key={word} className="whitespace-nowrap inline-block">
                  {word.split("").map((char, index) => {
                    const letterIdx = offset + index;

                    return (
                      <motion.span
                        key={`${word}-${index}`}
                        className="inline-block will-change-transform"
                        initial={reduce ? false : { opacity: 0, y: -36 }}
                        animate={
                          reduce || bannerInView
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: -36 }
                        }
                        transition={{
                          duration: reduce ? 0 : 0.55,
                          delay: !reduce && bannerInView ? letterIdx * 0.085 : 0,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <span className="footer-letter">
                          <span className="footer-letter-glyph">{char}</span>
                        </span>
                      </motion.span>
                    );
                  })}
                </span>
              );
            })}
          </h2>
        </div>

        {/* Main Footer Info Grid: Left (About), Middle (Waving Mascot), Right (Navigation & Socials) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-center pb-12 sm:pb-16 pt-4 sm:pt-8">
          {/* Left: Brand & About Section */}
          <div className="md:col-span-4 flex flex-col items-start text-left">
            <div className="flex items-center gap-3.5 mb-5">
              <img
                src={ggscLogo}
                alt="GGSC UEMK Logo"
                loading="lazy"
                decoding="async"
                className="w-11 h-11 object-contain"
              />
              <span className="text-base sm:text-lg font-bold tracking-wider uppercase text-[#F5F2EB] leading-snug text-left">
                Google Gemini Student Community UEMK
              </span>
            </div>

            <p className="text-sm text-[#F5F2EB]/75 leading-relaxed max-w-md mb-6">
              Empowering student developers and creators at the University of
              Engineering &amp; Management, Kolkata through hands-on AI
              workshops, hackathons, and collaborative open-source projects.
            </p>

            <span className="text-xs text-[#D8D1C6]/70 font-medium">
              University of Engineering &amp; Management, Kolkata · West Bengal,
              India
            </span>
          </div>

          {/* Middle on desktop, bottom on mobile: Waving GGSC Mascot */}
          <div className="order-3 md:order-2 md:col-span-4 flex flex-col items-center justify-center">
            <FooterMascot active={active} />
          </div>

          {/* Right on desktop, above mascot on mobile: Navigation & Socials */}
          <div className="order-2 md:order-3 md:col-span-4 grid grid-cols-2 gap-8 items-start">
            {/* Quick Navigation */}
            <div className="flex flex-col items-start text-left">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#D8D1C6] mb-4">
                Navigation
              </h4>
              <ul className="space-y-2 text-sm text-left">
                {navLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      className="text-[#F5F2EB]/75 hover:text-white hover:translate-x-0.5 inline-block transition-all duration-150 cursor-pointer"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Connect & Social Squircles */}
            <div className="flex flex-col items-start text-left">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#D8D1C6] mb-4">
                Socials
              </h4>

              <div className="flex flex-wrap justify-start items-center gap-3 mb-6">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    title={social.name}
                    className={`w-11 h-11 rounded-2xl bg-[rgba(245,242,235,0.08)] border border-[rgba(245,242,235,0.28)] backdrop-blur-md flex items-center justify-center text-[#F5F2EB]/85 hover:bg-[rgba(245,242,235,0.16)] hover:scale-105 active:scale-95 transition-all duration-200 shadow-[0_8px_20px_rgba(7,23,70,0.4)] ${social.hoverBorder}`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>

              <div className="text-xs text-[#F5F2EB]/70 space-y-1">
                <span className="block text-[#D8D1C6]/65 uppercase tracking-wider text-[10px] font-semibold">
                  Get in Touch
                </span>
                <a
                  href="mailto:ggscuemk@gmail.com"
                  className="text-sm font-medium text-[#F5F2EB] hover:text-white hover:underline block break-all"
                >
                  ggscuemk@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sub-Footer */}
        <div className="pt-7 sm:pt-8 border-t border-[#F5F2EB]/15 flex items-center justify-center text-center text-xs text-[#D8D1C6]/70">
          <p>© 2026 GGSC UEMK. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
