import { useEffect, useRef, useState } from "react";
import avatar0 from "../assets/team/avatar-0.png";
import avatar1 from "../assets/team/avatar-1.png";
import avatar2 from "../assets/team/avatar-2.png";
import avatar3 from "../assets/team/avatar-3.png";
import avatar4 from "../assets/team/avatar-4.png";
import avatar5 from "../assets/team/avatar-5.png";
import avatar6 from "../assets/team/avatar-6.png";
import avatar7 from "../assets/team/avatar-7.png";
import avatar8 from "../assets/team/avatar-8.png";

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  avatar: string;
  pendulumClass: string;
  linkedin?: string;
  instagram?: string;
  github?: string;
}

const ROW_1_EXE_TOP: TeamMember[] = [
  {
    id: "pallabi-roy",
    name: "Pallabi Roy",
    designation: "Chairperson",
    avatar: avatar1,
    pendulumClass: "animate-pendulum-0",
    linkedin: "https://www.linkedin.com/in/pallabi-roy-34273538b",
    instagram: "https://www.instagram.com/y_umi.06",
    github: "https://github.com/Yumi0706",
  },
  {
    id: "swastik-manna",
    name: "Swastik Manna",
    designation: "Vice-Chairperson",
    avatar: avatar0,
    pendulumClass: "animate-pendulum-1",
    linkedin: "https://www.linkedin.com/in/swastik-manna-b09ba3301",
    instagram: "https://www.instagram.com/heaven_swastik",
    github: "https://github.com/heaven-swastik",
  },
];

const ROW_2_EXE_REST: TeamMember[] = [
  {
    id: "debojeet-banerjee-exec",
    name: "Debojeet Banerjee",
    designation: "Executive Secretary",
    avatar: avatar2,
    pendulumClass: "animate-pendulum-0",
    linkedin: "https://www.linkedin.com/in/debojeet-banerjee",
    instagram: "https://www.instagram.com/deb.o.jeet",
    github: "https://github.com/debojeet-codes",
  },
  {
    id: "parnatosh-mukherjee",
    name: "Parnatosh Mukherjee",
    designation: "Executive Secretary",
    avatar: avatar3,
    pendulumClass: "animate-pendulum-2",
    linkedin: "https://www.linkedin.com/in/parnatosh-mukherjee-00466a309",
    instagram: "https://www.instagram.com/parna_vegas_001",
  },
  {
    id: "sagnik-saha",
    name: "Sagnik Saha",
    designation: "Treasurer",
    avatar: avatar4,
    pendulumClass: "animate-pendulum-1",
    linkedin: "https://www.linkedin.com/in/sagnik-saha-2a1301314",
  },
];

const ROW_3_ADVISORS_FOUNDERS: TeamMember[] = [
  {
    id: "sattwik-singha-roy",
    name: "Sattwik Singha Roy",
    designation: "Student Advisor",
    avatar: avatar5,
    pendulumClass: "animate-pendulum-0",
    linkedin: "https://www.linkedin.com/in/sattwik-singha-roy-0a6333245",
    instagram: "https://www.instagram.com/lifeofsattu",
  },
  {
    id: "ashna-islam",
    name: "Ashna Islam",
    designation: "Founder",
    avatar: avatar1,
    pendulumClass: "animate-pendulum-1",
  },
  {
    id: "arnab-sarkar",
    name: "Arnab Sarkar",
    designation: "Co-Founder",
    avatar: avatar6,
    pendulumClass: "animate-pendulum-2",
  },
];

const ROW_4_LEADS: TeamMember[] = [
  {
    id: "diptodeep-biswas",
    name: "Diptodeep Biswas",
    designation: "Web Dev Lead",
    avatar: avatar6,
    pendulumClass: "animate-pendulum-0",
  },
  {
    id: "tridibesh-sen",
    name: "Tridibesh Sen",
    designation: "Web Dev Co-Lead",
    avatar: avatar4,
    pendulumClass: "animate-pendulum-1",
  },
  {
    id: "debojeet-banerjee-graphics",
    name: "Debojeet Banerjee",
    designation: "Graphics Lead",
    avatar: avatar2,
    pendulumClass: "animate-pendulum-2",
    linkedin: "https://www.linkedin.com/in/debojeet-banerjee",
    instagram: "https://www.instagram.com/deb.o.jeet",
    github: "https://github.com/debojeet-codes",
  },
  {
    id: "snigdha-singha",
    name: "Snigdha Singha",
    designation: "Social Media Lead",
    avatar: avatar7,
    pendulumClass: "animate-pendulum-3",
    linkedin: "https://www.linkedin.com/in/snigdha-singha-056bb2317",
    instagram: "https://www.instagram.com/yours_mee.mee",
  },
];

const ROW_5_LEADS: TeamMember[] = [
  {
    id: "suvrojeet-paul",
    name: "Suvrojeet Paul",
    designation: "Photography/Videography Lead",
    avatar: avatar8,
    pendulumClass: "animate-pendulum-0",
    linkedin: "https://www.linkedin.com/in/suvrojeet-paul-93714b3b6",
    instagram: "https://www.instagram.com/suvrojeet_paul",
    github: "https://github.com/suvrojeetpaul",
  },
  {
    id: "ritimukta-pal",
    name: "Ritimukta Pal",
    designation: "Content Lead",
    avatar: avatar1,
    pendulumClass: "animate-pendulum-1",
    linkedin: "https://www.linkedin.com/in/ritimukta-pal-817302428",
    instagram: "https://www.instagram.com/the_l0st_sunshine",
  },
  {
    id: "debayan-chowdhury",
    name: "Debayan Chowdhury",
    designation: "Student Operations Lead",
    avatar: avatar3,
    pendulumClass: "animate-pendulum-2",
    linkedin: "https://www.linkedin.com/in/debayan-chowdhury-a46356356",
    instagram: "https://www.instagram.com/debayanchowdhury38",
  },
  {
    id: "susmita-raha",
    name: "Susmita Raha",
    designation: "Logistics Lead",
    avatar: avatar7,
    pendulumClass: "animate-pendulum-3",
    linkedin: "https://www.linkedin.com/in/susmita-raha-3b14ba216",
    instagram: "https://www.instagram.com/susmita0610",
    github: "https://github.com/susmitaxofficial",
  },
];

function CardClamp({ id, prefix }: { id: string; prefix: string }) {
  const gradientId = `clip-${prefix}-${id}`;
  return (
    <div className="relative -mt-1 flex flex-col items-center z-20 pointer-events-none">
      <svg
        width="22"
        height="26"
        viewBox="0 0 22 26"
        fill="none"
        className="filter drop-shadow-[0_2px_4px_rgba(10,22,35,0.35)]"
      >
        <defs>
          <linearGradient id={`${gradientId}-gold`} x1="0" y1="0" x2="22" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF4D0" />
            <stop offset="25%" stopColor="#F9E076" />
            <stop offset="60%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8C6718" />
          </linearGradient>
          <linearGradient id={`${gradientId}-brass`} x1="0" y1="0" x2="10" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDEAA2" />
            <stop offset="100%" stopColor="#7A5600" />
          </linearGradient>
        </defs>
        <circle cx="11" cy="7" r="5.5" stroke={`url(#${gradientId}-gold)`} strokeWidth="2.5" fill="none" />
        <circle cx="11" cy="7" r="2.8" fill="#4A3403" opacity="0.3" />
        <rect x="5" y="11" width="12" height="13" rx="2.5" fill={`url(#${gradientId}-gold)`} />
        <circle cx="11" cy="17.5" r="2.2" fill={`url(#${gradientId}-brass)`} />
        <circle cx="11" cy="17.5" r="1" fill="#3D2900" />
      </svg>
    </div>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function SocialButton({
  url,
  label,
  hoverClass,
  icon,
}: {
  url?: string;
  label: string;
  hoverClass: string;
  icon: React.ReactNode;
}) {
  const base =
    "w-7 h-7 rounded-lg bg-white/90 text-[#213960] flex items-center justify-center transition-all duration-200 border border-[#213960]/15 shadow-2xs";
  if (!url) {
    return (
      <span aria-label={`${label} unavailable`} title={`${label} unavailable`} className={`${base} opacity-30 cursor-not-allowed`}>
        {icon}
      </span>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`${base} ${hoverClass} hover:text-white hover:shadow hover:scale-110 active:scale-95 cursor-pointer`}
    >
      {icon}
    </a>
  );
}

function MemberHangingCard({
  member,
  nodeX,
  nodeY,
  stringLength,
  zIndex,
  prefix,
  onMouseEnter,
  onMouseLeave,
}: {
  member: TeamMember;
  nodeX: number;
  nodeY: number;
  stringLength: number;
  zIndex: number;
  prefix: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <div
      className={`absolute top-0 flex flex-col items-center ${member.pendulumClass}`}
      style={{
        left: `${nodeX}px`,
        top: `${nodeY}px`,
        width: 0,
        zIndex,
        transformOrigin: "top center",
        willChange: "transform",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div
        className="w-[2px] bg-gradient-to-b from-[#C59B27] via-[#FDEAA2] to-[#B88728] shadow-[0_1px_3px_rgba(180,130,30,0.4)]"
        style={{ height: `${stringLength}px`, transform: "translateZ(0)" }}
      />
      <CardClamp id={member.id} prefix={prefix} />

      <div
        className="relative -mt-2 select-none font-card-ui group transition-transform duration-300 hover:scale-[1.03]"
        style={{ width: "214px", height: "308px", transform: "translateZ(0)", willChange: "transform" }}
      >
        <div className="w-full h-full rounded-[20px] p-3.5 flex flex-col justify-between bg-[#FCFBF9] border border-[#213960]/15 shadow-[0_4px_6px_-1px_rgba(10,22,35,0.06),0_16px_32px_-8px_rgba(10,22,35,0.14),inset_0_1px_1px_rgba(255,255,255,1),inset_0_-1px_1px_rgba(33,57,96,0.05)] ring-1 ring-[#D8D1C6]/40 overflow-hidden group-hover:shadow-[0_8px_16px_-2px_rgba(10,22,35,0.08),0_24px_44px_-10px_rgba(10,22,35,0.22)] transition-shadow duration-300">
          <div className="w-9 h-2 rounded-full bg-[#EAE5DA] border border-[#C59B27]/40 shadow-inner mx-auto -mt-1 mb-0.5 flex items-center justify-center">
            <div className="w-5 h-0.5 rounded-full bg-[#0A1623]/25" />
          </div>

          <div className="relative w-full h-[150px] rounded-xl overflow-hidden bg-gradient-to-br from-[#F5F2EB] to-[#E9E4D8] border border-[#213960]/12 my-1 shadow-inner">
            <img
              src={member.avatar}
              alt={member.name}
              className="w-full h-full object-cover object-top scale-115 origin-top transition-transform duration-500 group-hover:scale-120"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>

          <div className="px-0.5 relative z-10 pb-1">
            <h3 className="text-[14.5px] font-extrabold text-[#0A1623] tracking-tight leading-snug truncate">
              {member.name}
            </h3>
            <p className="text-[9.5px] font-medium text-[#2E5085] mt-0.5 leading-tight truncate">
              {member.designation}
            </p>
          </div>

          <div className="border-t border-[#213960]/10 pt-2 flex items-center justify-center gap-3 relative z-10">
            <SocialButton
              url={member.linkedin}
              label={`${member.name} on LinkedIn`}
              hoverClass="hover:bg-[#0077B5]"
              icon={<LinkedinIcon />}
            />
            <SocialButton
              url={member.instagram}
              label={`${member.name} on Instagram`}
              hoverClass="hover:bg-[#E1306C]"
              icon={<InstagramIcon />}
            />
            <SocialButton
              url={member.github}
              label={`${member.name} on GitHub`}
              hoverClass="hover:bg-[#0A1623]"
              icon={<GithubIcon />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

interface CableNode {
  member: TeamMember;
  nodeX: number;
  nodeY: number;
  stringLength: number;
}

function CableRowRig({
  nodes,
  stageWidth,
  stageHeight,
  cablePath,
  leftBracketX,
  rightBracketX,
  prefix,
  scale,
  hoveredCard,
  onMouseEnter,
  onMouseLeave,
}: {
  nodes: CableNode[];
  stageWidth: number;
  stageHeight: number;
  cablePath: string;
  leftBracketX: number;
  rightBracketX: number;
  prefix: string;
  scale: number;
  hoveredCard: string | null;
  onMouseEnter: (id: string) => void;
  onMouseLeave: () => void;
}) {
  return (
    <div
      className="relative flex items-center justify-center overflow-visible mx-auto"
      style={{ width: `${stageWidth * scale}px`, height: `${stageHeight * scale}px` }}
    >
      <div
        className="absolute top-0 overflow-visible select-none"
        style={{
          width: `${stageWidth}px`,
          height: `${stageHeight}px`,
          left: "50%",
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin: "top center",
        }}
      >
        <svg
          className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-visible"
          viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        >
          <defs>
            <filter id={`shadow-${prefix}`} x="-5%" y="-10%" width="110%" height="200%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#0A1623" floodOpacity="0.3" />
            </filter>
            <linearGradient id={`gold-${prefix}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF4D0" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#7A5600" />
            </linearGradient>
            <linearGradient id={`blue-${prefix}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E5085" />
              <stop offset="50%" stopColor="#1B3154" />
              <stop offset="100%" stopColor="#0E1D33" />
            </linearGradient>
          </defs>

          <path d={cablePath} fill="none" stroke="rgba(10,22,35,0.22)" strokeWidth="3.2" strokeLinecap="round" transform="translate(0, 3)" />
          <path d={cablePath} fill="none" stroke={`url(#blue-${prefix})`} strokeWidth="1.8" strokeLinecap="round" />
          <path d={cablePath} fill="none" stroke="#6898D8" strokeWidth="0.6" strokeOpacity="0.75" strokeLinecap="round" />

          {[leftBracketX - 4, rightBracketX - 5].map((bx, idx) => (
            <g key={idx} transform={`translate(${bx}, 18)`}>
              <rect x="0" y="0" width="9" height="28" rx="2.5" fill={`url(#gold-${prefix})`} filter={`url(#shadow-${prefix})`} />
              <circle cx="4.5" cy="6" r="1.6" fill="#4A3403" />
              <circle cx="4.5" cy="22" r="1.6" fill="#4A3403" />
              <circle cx={idx === 0 ? 7 : 2} cy="14" r="3" fill="#B88728" stroke="#FDEAA2" strokeWidth="0.8" />
            </g>
          ))}

          {nodes.map((node) => (
            <g key={node.member.id} transform={`translate(${node.nodeX}, ${node.nodeY})`}>
              <circle cx="0" cy="0" r="3.5" fill="#1B3154" stroke={`url(#gold-${prefix})`} strokeWidth="1.2" />
            </g>
          ))}
        </svg>

        {nodes.map((node) => (
          <MemberHangingCard
            key={node.member.id}
            member={node.member}
            nodeX={node.nodeX}
            nodeY={node.nodeY}
            stringLength={node.stringLength}
            zIndex={hoveredCard === node.member.id ? 40 : 20}
            prefix={prefix}
            onMouseEnter={() => onMouseEnter(node.member.id)}
            onMouseLeave={onMouseLeave}
          />
        ))}
      </div>
    </div>
  );
}

const buildRow2Nodes = (m: TeamMember[]): CableNode[] => [
  { member: m[0], nodeX: 190, nodeY: 40, stringLength: 76 },
  { member: m[1], nodeX: 450, nodeY: 40, stringLength: 92 },
];

const buildRow3Nodes = (m: TeamMember[]): CableNode[] => [
  { member: m[0], nodeX: 180, nodeY: 36, stringLength: 74 },
  { member: m[1], nodeX: 440, nodeY: 42, stringLength: 94 },
  { member: m[2], nodeX: 700, nodeY: 36, stringLength: 76 },
];

const buildRow4Nodes = (m: TeamMember[]): CableNode[] => [
  { member: m[0], nodeX: 145, nodeY: 36, stringLength: 74 },
  { member: m[1], nodeX: 395, nodeY: 42, stringLength: 96 },
  { member: m[2], nodeX: 645, nodeY: 38, stringLength: 72 },
  { member: m[3], nodeX: 895, nodeY: 35, stringLength: 94 },
];

const buildMobilePair = (a: TeamMember, b: TeamMember): CableNode[] => [
  { member: a, nodeX: 122, nodeY: 36, stringLength: 74 },
  { member: b, nodeX: 348, nodeY: 42, stringLength: 96 },
];

export default function Team() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "150px 0px" }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) setContainerWidth(containerRef.current.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const desktopScale = Math.min(1, Math.max(0.5, (containerWidth - 48) / 1040));
  const mobileScale = Math.min(0.85, Math.max(0.6, (containerWidth - 16) / 470));

  const mobilePairs: Array<{ prefix: string; nodes: CableNode[]; single?: boolean }> = [
    { prefix: "m1", nodes: buildMobilePair(ROW_1_EXE_TOP[0], ROW_1_EXE_TOP[1]) },
    { prefix: "m2", nodes: buildMobilePair(ROW_2_EXE_REST[0], ROW_2_EXE_REST[1]) },
    { prefix: "m3", nodes: [{ member: ROW_2_EXE_REST[2], nodeX: 140, nodeY: 40, stringLength: 84 }], single: true },
    { prefix: "m4", nodes: buildMobilePair(ROW_3_ADVISORS_FOUNDERS[0], ROW_3_ADVISORS_FOUNDERS[1]) },
    { prefix: "m5", nodes: [{ member: ROW_3_ADVISORS_FOUNDERS[2], nodeX: 140, nodeY: 40, stringLength: 84 }], single: true },
    { prefix: "m6", nodes: buildMobilePair(ROW_4_LEADS[0], ROW_4_LEADS[1]) },
    { prefix: "m7", nodes: buildMobilePair(ROW_4_LEADS[2], ROW_4_LEADS[3]) },
    { prefix: "m8", nodes: buildMobilePair(ROW_5_LEADS[0], ROW_5_LEADS[1]) },
    { prefix: "m9", nodes: buildMobilePair(ROW_5_LEADS[2], ROW_5_LEADS[3]) },
  ];

  return (
    <section
      ref={sectionRef}
      id="team"
      className={`w-full min-h-screen bg-beige text-royal-dark flex flex-col justify-center items-center px-2 sm:px-6 py-12 relative overflow-hidden select-none${
        inView ? "" : " team-paused"
      }`}
    >
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-royal-accent/5 via-sky-200/10 to-transparent blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="text-center mb-6 sm:mb-10 z-10">
        <h2 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-wider uppercase text-royal-dark">
          Our Team
        </h2>
        <div className="w-24 h-1.5 bg-royal mx-auto mt-2.5 rounded-full" />
        <p className="text-xs sm:text-sm text-royal/70 uppercase tracking-widest mt-2 font-medium">
          Minds Behind GGSC UEMK
        </p>
      </div>

      <div ref={containerRef} className="w-full max-w-6xl mx-auto flex items-center justify-center overflow-hidden my-auto py-2">
        {/* Desktop: 5 rows (2, 3, 3, 4, 4) */}
        <div className="hidden md:flex flex-col items-center gap-6 sm:gap-8 w-full">
          <CableRowRig
            nodes={buildRow2Nodes(ROW_1_EXE_TOP)}
            stageWidth={640}
            stageHeight={495}
            cablePath="M 20 32 Q 170 44 320 42 Q 470 44 620 32"
            leftBracketX={20}
            rightBracketX={620}
            prefix="d1"
            scale={desktopScale}
            hoveredCard={hoveredCard}
            onMouseEnter={setHoveredCard}
            onMouseLeave={() => setHoveredCard(null)}
          />
          <CableRowRig
            nodes={buildRow3Nodes(ROW_2_EXE_REST)}
            stageWidth={880}
            stageHeight={495}
            cablePath="M 20 32 Q 230 46 440 42 Q 650 46 860 32"
            leftBracketX={20}
            rightBracketX={860}
            prefix="d2"
            scale={desktopScale}
            hoveredCard={hoveredCard}
            onMouseEnter={setHoveredCard}
            onMouseLeave={() => setHoveredCard(null)}
          />
          <CableRowRig
            nodes={buildRow3Nodes(ROW_3_ADVISORS_FOUNDERS)}
            stageWidth={880}
            stageHeight={495}
            cablePath="M 20 32 Q 230 46 440 42 Q 650 46 860 32"
            leftBracketX={20}
            rightBracketX={860}
            prefix="d3"
            scale={desktopScale}
            hoveredCard={hoveredCard}
            onMouseEnter={setHoveredCard}
            onMouseLeave={() => setHoveredCard(null)}
          />
          <CableRowRig
            nodes={buildRow4Nodes(ROW_4_LEADS)}
            stageWidth={1040}
            stageHeight={495}
            cablePath="M 20 32 Q 260 46 520 40 Q 780 46 1020 32"
            leftBracketX={20}
            rightBracketX={1020}
            prefix="d4"
            scale={desktopScale}
            hoveredCard={hoveredCard}
            onMouseEnter={setHoveredCard}
            onMouseLeave={() => setHoveredCard(null)}
          />
          <CableRowRig
            nodes={buildRow4Nodes(ROW_5_LEADS)}
            stageWidth={1040}
            stageHeight={495}
            cablePath="M 20 32 Q 260 46 520 40 Q 780 46 1020 32"
            leftBracketX={20}
            rightBracketX={1020}
            prefix="d5"
            scale={desktopScale}
            hoveredCard={hoveredCard}
            onMouseEnter={setHoveredCard}
            onMouseLeave={() => setHoveredCard(null)}
          />
        </div>

        {/* Mobile: 2-per-row hanging cable rigs */}
        <div className="flex md:hidden flex-col items-center gap-6 sm:gap-8 w-full max-w-lg mx-auto">
          {mobilePairs.map((row) => (
            <CableRowRig
              key={row.prefix}
              nodes={row.nodes}
              stageWidth={row.single ? 280 : 470}
              stageHeight={row.single ? 470 : 450}
              cablePath={row.single ? "M 16 32 Q 78 42 140 40 Q 202 42 264 32" : "M 16 32 Q 125 44 235 42 Q 345 44 454 32"}
              leftBracketX={16}
              rightBracketX={row.single ? 264 : 454}
              prefix={row.prefix}
              scale={mobileScale}
              hoveredCard={hoveredCard}
              onMouseEnter={setHoveredCard}
              onMouseLeave={() => setHoveredCard(null)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
