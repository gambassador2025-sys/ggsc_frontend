import cydropreneurPoster from "../assets/events/posters/cydropreneur.webp";
import chamberPoster from "../assets/events/posters/chamber-of-secrets.jpeg";
import gameNightPoster from "../assets/events/posters/game-night.webp";
import codingNinjaPoster from "../assets/events/posters/coding-ninja.webp";
import untoldPerceptionPoster from "../assets/events/posters/untold-perception.jpeg";
import mysticanvasPoster from "../assets/events/posters/mysticanvas.webp";
import cydropreneurFramed from "../assets/events/framed/cydropreneur.png";
import chamberFramed from "../assets/events/framed/chamber-of-secrets.png";
import gameNightFramed from "../assets/events/framed/game-night.png";
import codingNinjaFramed from "../assets/events/framed/coding-ninja.png";
import untoldPerceptionFramed from "../assets/events/framed/untold-perception.png";
import mysticanvasFramed from "../assets/events/framed/mysticanvas.png";

export interface EventItem {
  id: string;
  code: string;
  title: string;
  tag: string;
  statusLabel: string;
  date: string;
  venue: string;
  tagline: string;
  desc: string;
  story: string;
  highlights: string[];
  techBadges?: string[];
  poster: string;
  framedPoster: string;
  accentColor: string;
  googleDot: string;
  bayName?: string;
}

export interface EventTestimonial {
  name: string;
  text: string;
}

// Top 3 flagship/signature exhibitions featured across Bays 01 to 03
export const FEATURED_EVENTS: EventItem[] = [
  {
    id: "cydropreneur",
    code: "EXHIBIT // 01",
    title: "Cydropreneur",
    tag: "AI & Android",
    statusLabel: "Flagship Workshop",
    date: "08th August 2026",
    venue: "FICCI Auditorium",
    tagline: "Your Next Line of Code Could Be a Company",
    desc: "Build Android applications in an immersive, hands-on workshop.",
    story:
      "Organised by GGSC in collaboration with the IEM/UEM Innovation & Entrepreneurship Development Cell and Dept. of CST, CSIT, CSE (NW) & CSE (CS): an intensive build lab uniting Android engineering, Gemini AI, and product pitching.",
    highlights: [
      "10 AM Onwards · Live Android & AI Build Lab",
      "Ideation to Product Pitching Track",
      "Organised with IEM/UEM Innovation Cell",
      "Hands-on Mentorship & Community Showcase",
    ],
    techBadges: ["Kotlin / Android", "Gemini AI", "Venture Lab"],
    poster: cydropreneurPoster,
    framedPoster: cydropreneurFramed,
    accentColor: "#4285F4",
    googleDot: "#4285F4",
    bayName: "I · Flagship Hall",
  },
  {
    id: "chamber-of-secrets",
    code: "EXHIBIT // 02",
    title: "Chamber of Secrets",
    tag: "Treasure Hunt",
    statusLabel: "Offline Adventure",
    date: "Feb 07, 2026",
    venue: "UEMK Campus (Offline)",
    tagline: "Decipher the Clues. Unlock the Vault.",
    desc: "An immersive treasure hunt adventure where participants navigate hidden clues and ancient mysteries to claim the ultimate prize.",
    story:
      "UEM Kolkata transformed into a live campus-wide cipher trail where student squads raced through cryptographic puzzles, QR checkpoints, and logic riddles to unlock the Chamber.",
    highlights: [
      "Campus-Wide Offline Puzzle Labyrinth",
      "Multi-Stage Cipher & Logic Checkpoints",
      "Team Strategy Against the Clock",
      "Grand Vault Finale & Prizes",
    ],
    techBadges: ["Cipher Trail", "Campus Live", "Squad Logic"],
    poster: chamberPoster,
    framedPoster: chamberFramed,
    accentColor: "#D4AF37",
    googleDot: "#FBBC05",
    bayName: "II · Mystery Wing",
  },
  {
    id: "game-night",
    code: "EXHIBIT // 03",
    title: "Game Night",
    tag: "Gaming",
    statusLabel: "Arena Series",
    date: "28th to 30th April, 2026",
    venue: "Student Center · Online",
    tagline: "Roll the Fate. Rise Through Chaos. Become the Conqueror.",
    desc: "Strategy, chaos, and late-night gaming battles across multiple arenas.",
    story:
      "Three nights of high-stakes strategic gauntlets guiding players across six escalating stages: Start, Build, Debug, Strategy, Execute, and Victory.",
    highlights: [
      "3-Night Multi-Arena Gauntlet (28th-30th April)",
      "6-Stage Progression: Start to Victory",
      "Organised with CST, CSIT, CSE(CS) & CSE(NW)",
      "Squad Brackets & Live Standings",
    ],
    techBadges: ["Start", "Build", "Debug", "Strategy", "Execute", "Victory"],
    poster: gameNightPoster,
    framedPoster: gameNightFramed,
    accentColor: "#34A853",
    googleDot: "#34A853",
    bayName: "III · Arena Wing",
  },
];

// Remaining 3 events showcased together in Bay 04 (Hanging Triptych Vault)
export const ARCHIVE_EVENTS: EventItem[] = [
  {
    id: "coding-ninja",
    code: "VAULT // 04",
    title: "Coding Ninja",
    tag: "Competitive",
    statusLabel: "Algorithm Clash",
    date: "Oct 19, 2025",
    venue: "Lab 4 · HackerRank",
    tagline: "Think · Code · Conquer",
    desc: "Competitive coding challenge focused on speed, logic, and problem solving.",
    story:
      "An intense one-hour HackerRank algorithmic sprint (8 PM to 9 PM) open to 1st through 3rd year students across CST, CSIT, CSE(NW), and CSE(CS).",
    highlights: [
      "Hosted on HackerRank (8 PM to 9 PM)",
      "Open for 1st to 3rd Year Students",
      "Timed Leaderboard & Logic Sprint",
    ],
    poster: codingNinjaPoster,
    framedPoster: codingNinjaFramed,
    accentColor: "#4285F4",
    googleDot: "#4285F4",
  },
  {
    id: "untold-perception",
    code: "VAULT // 05",
    title: "Untold Perception",
    tag: "Photography",
    statusLabel: "Visual Storytelling",
    date: "Sept 26 to Oct 04, 2025",
    venue: "Creative Hall",
    tagline: "Capture the Uncaptureable · Visualisation of the Six Senses",
    desc: "A visual exploration of human senses through abstract photography and storytelling.",
    story:
      "A multi-day photography challenge inviting creators to translate sight, sound, touch, intuition, and emotion into evocative visual frames.",
    highlights: [
      "Theme: Visualisation of the Six Senses",
      "Submission Window: Sept 26 to Oct 4, 2025",
      "Results Declared October 11, 2025",
    ],
    poster: untoldPerceptionPoster,
    framedPoster: untoldPerceptionFramed,
    accentColor: "#EA4335",
    googleDot: "#EA4335",
  },
  {
    id: "mysticanvas",
    code: "VAULT // 06",
    title: "MystiCanvas",
    tag: "Design",
    statusLabel: "Flyer Sprint",
    date: "Sept 24, 2025",
    venue: "Design Arena · Online",
    tagline: "Where Creativity Meets Canvas",
    desc: "Digital poster design competition blending creativity and storytelling.",
    story:
      "A 12-hour creative sprint kicking off with an 8:00 AM theme reveal, challenging designers to craft high-impact visual posters by 9:00 PM.",
    highlights: [
      "8:00 AM Theme Reveal · 12-Hour Sprint",
      "Digital Poster & Typography Craft",
      "Results Declared Sept 27, 2025",
    ],
    poster: mysticanvasPoster,
    framedPoster: mysticanvasFramed,
    accentColor: "#34A853",
    googleDot: "#FBBC05",
  },
];

export const EVENT_TESTIMONIALS: EventTestimonial[] = [
  {
    name: "Debdip Ghosh",
    text: "It was a lovely event really enjoyed a lot and lastly learned something.",
  },
  {
    name: "Shrabani Modak",
    text: "Thank you to the entire Cydropreneur team for organizing such a wonderful event. Keep inspiring and creating more opportunities!",
  },
  {
    name: "Shaurya Das",
    text: "You killed it guys.",
  },
  {
    name: "Vaishnavi Gupta",
    text: "You all just have taken initiative for us to climb our first career related milestone.",
  },
  {
    name: "Hardik Basu",
    text: "Organizing such events are no joke so this was a job very well done.",
  },
  {
    name: "Swayang Nayek",
    text: "Website is very good...",
  },
];
