import heroGroupStage from "../../assets/gallery/00-hero-group-stage.jpg";
import cydroStage from "../../assets/gallery/00-hero-cydropreneur-stage.webp";
import cydroCrowd from "../../assets/gallery/01-cydropreneur-crowd.webp";
import cydroCompose from "../../assets/gallery/02-cydropreneur-compose.webp";
import cosSpeaker from "../../assets/gallery/03-cos-speaker.webp";
import cydroWhiteboard from "../../assets/gallery/04-cydropreneur-whiteboard.webp";
import cosCollab from "../../assets/gallery/05-cos-collaboration.webp";
import cydroQaMentor from "../../assets/gallery/06-cydropreneur-qa-mentor.webp";
import cydroPodium from "../../assets/gallery/07-cydropreneur-podium.webp";
import cosParticipantsCandid from "../../assets/gallery/08-cos-participants-candid.webp";
import cydroParticipantMic from "../../assets/gallery/09-cydropreneur-participant-mic.webp";
import cydroFelicitation from "../../assets/gallery/10-cydropreneur-felicitation.webp";
import cydroParticipantsSmile from "../../assets/gallery/11-cydropreneur-participants-smile.webp";
import cosDeskParticipants from "../../assets/gallery/12-cos-desk-participants.webp";

export interface GalleryExhibit {
  id: string;
  title: string;
  eventLabel: string;
  caption: string;
  src: string;
  room: 1 | 2;
  wallPos: [number, number, number];
  rotY: number;
  frameSize: [number, number];
  stopIndex: number;
  stopT: number;
  accentHex: string;
  isFinale?: boolean;
}

export interface GalleryStop {
  id: string;
  short: string;
  roomLabel: string;
  title: string;
  subtitle: string;
  stopT: number;
  botPos: [number, number, number];
  botRotY: number;
  focusExhibitId?: string;
}

export const GALLERY_EXHIBITS: GalleryExhibit[] = [
  // ================= ROOM 1: STAGE & MENTORSHIP HALL (z: 0 to -18) =================
  {
    id: "cydro-stage",
    title: "CydroPreneur Keynote",
    eventLabel: "CydroPreneur · Aug 2026",
    caption: "Mentor opening on Android Studio & Jetpack workflows before a full auditorium.",
    src: cydroStage,
    room: 1,
    wallPos: [-5.32, 2.55, -4.4],
    rotY: Math.PI / 2,
    frameSize: [2.7, 2.05],
    stopIndex: 1,
    stopT: 0.21,
    accentHex: "#4285F4",
  },
  {
    id: "cydro-podium",
    title: "Stage Address",
    eventLabel: "CydroPreneur · UEM Auditorium",
    caption: "Welcoming student builders, developers, and campus innovators to the stage.",
    src: cydroPodium,
    room: 1,
    wallPos: [-5.32, 2.55, -7.8],
    rotY: Math.PI / 2,
    frameSize: [1.85, 2.35],
    stopIndex: 1,
    stopT: 0.24,
    accentHex: "#EA4335",
  },
  {
    id: "cydro-compose",
    title: "Jetpack Compose Track",
    eventLabel: "CydroPreneur · Mentor Session",
    caption: "Deep-dive walkthrough into declarative UI engineering with hands-on code demos.",
    src: cydroCompose,
    room: 1,
    wallPos: [5.32, 2.55, -6.2],
    rotY: -Math.PI / 2,
    frameSize: [2.65, 2.0],
    stopIndex: 2,
    stopT: 0.36,
    accentHex: "#FBBC05",
  },
  {
    id: "cydro-whiteboard",
    title: "Architecture & Q&A",
    eventLabel: "CydroPreneur · Live Board",
    caption: "Mentors mapping real-world system patterns right on the whiteboard with students.",
    src: cydroWhiteboard,
    room: 1,
    wallPos: [5.32, 2.55, -9.8],
    rotY: -Math.PI / 2,
    frameSize: [1.85, 2.35],
    stopIndex: 2,
    stopT: 0.39,
    accentHex: "#34A853",
  },
  {
    id: "cos-speaker",
    title: "Chamber Briefing",
    eventLabel: "Chamber of Secrets · Feb 2026",
    caption: "Kickoff briefing guiding participating teams before decoding campus clues.",
    src: cosSpeaker,
    room: 1,
    wallPos: [-5.32, 2.55, -13.2],
    rotY: Math.PI / 2,
    frameSize: [2.7, 1.9],
    stopIndex: 3,
    stopT: 0.50,
    accentHex: "#D4AF37",
  },
  {
    id: "cydro-felicitation",
    title: "Speaker Felicitation",
    eventLabel: "GGSC UEMK · Appreciation",
    caption: "Honoring industry mentors and guest speakers for sharing their craft.",
    src: cydroFelicitation,
    room: 1,
    wallPos: [5.32, 2.55, -14.2],
    rotY: -Math.PI / 2,
    frameSize: [1.85, 2.35],
    stopIndex: 3,
    stopT: 0.53,
    accentHex: "#4285F4",
  },

  // ================= ROOM 2: COMMUNITY & MEMORIES HALL (z: -18 to -36) =================
  {
    id: "cydro-crowd",
    title: "Packed Coding Floor",
    eventLabel: "CydroPreneur · Hands-On Lab",
    caption: "Rows of participants coding in sync alongside live mentor guidance.",
    src: cydroCrowd,
    room: 2,
    wallPos: [-6.12, 2.55, -22.2],
    rotY: Math.PI / 2,
    frameSize: [2.75, 2.05],
    stopIndex: 4,
    stopT: 0.65,
    accentHex: "#4285F4",
  },
  {
    id: "cydro-qa-mentor",
    title: "Mentor 1-on-1 Dialogue",
    eventLabel: "CydroPreneur · Open Mic",
    caption: "Direct interactive mentorship bridging student questions with production insights.",
    src: cydroQaMentor,
    room: 2,
    wallPos: [-6.12, 2.55, -25.8],
    rotY: Math.PI / 2,
    frameSize: [2.5, 1.95],
    stopIndex: 4,
    stopT: 0.68,
    accentHex: "#34A853",
  },
  {
    id: "cydro-participant-mic",
    title: "Participant Voice",
    eventLabel: "CydroPreneur · Auditorium Mic",
    caption: "Student participants sharing ideas, questions, and takeaways with the whole hall.",
    src: cydroParticipantMic,
    room: 2,
    wallPos: [-6.12, 2.55, -29.4],
    rotY: Math.PI / 2,
    frameSize: [1.85, 2.35],
    stopIndex: 4,
    stopT: 0.71,
    accentHex: "#EA4335",
  },
  {
    id: "cos-collab",
    title: "Team Collaboration",
    eventLabel: "Chamber of Secrets · Sprint",
    caption: "Teams huddled around laptops solving multi-stage technical puzzles together.",
    src: cosCollab,
    room: 2,
    wallPos: [6.12, 2.55, -22.4],
    rotY: -Math.PI / 2,
    frameSize: [2.7, 1.9],
    stopIndex: 5,
    stopT: 0.79,
    accentHex: "#FBBC05",
  },
  {
    id: "cos-candid",
    title: "Campus Community",
    eventLabel: "Chamber of Secrets · Participants",
    caption: "High energy, teamwork, and camaraderie across batches at UEM Kolkata.",
    src: cosParticipantsCandid,
    room: 2,
    wallPos: [6.12, 2.55, -26.0],
    rotY: -Math.PI / 2,
    frameSize: [2.6, 1.85],
    stopIndex: 5,
    stopT: 0.82,
    accentHex: "#4285F4",
  },
  {
    id: "cydro-smile",
    title: "Shared Moments",
    eventLabel: "CydroPreneur · Attendees",
    caption: "Learning, laughing, and building lasting tech friendships along the way.",
    src: cydroParticipantsSmile,
    room: 2,
    wallPos: [6.12, 2.55, -29.4],
    rotY: -Math.PI / 2,
    frameSize: [2.45, 1.9],
    stopIndex: 5,
    stopT: 0.84,
    accentHex: "#34A853",
  },
  {
    id: "cos-desk",
    title: "Welcome & Check-In",
    eventLabel: "Chamber of Secrets · Desk",
    caption: "Participants gearing up at the registration desk before entering the arena.",
    src: cosDeskParticipants,
    room: 2,
    wallPos: [6.12, 2.55, -32.6],
    rotY: -Math.PI / 2,
    frameSize: [2.35, 1.75],
    stopIndex: 5,
    stopT: 0.86,
    accentHex: "#D4AF37",
  },

  // ================= GRAND FINALE BACK WALL =================
  {
    id: "ggsc-family-finale",
    title: "Built By Students",
    eventLabel: "GGSC UEM Kolkata · Community Wall",
    caption: "Participants, speakers, mentors, and student organizers united inside our UEMK auditorium.",
    src: heroGroupStage,
    room: 2,
    wallPos: [0, 2.75, -35.65],
    rotY: 0,
    frameSize: [5.4, 4.05],
    stopIndex: 6,
    stopT: 0.96,
    accentHex: "#D4AF37",
    isFinale: true,
  },
];

export const GALLERY_STOPS: GalleryStop[] = [
  {
    id: "threshold",
    short: "Gate",
    roomLabel: "Vestibule · Threshold",
    title: "Step Inside GGSC",
    subtitle: "Scroll or choose a stop to walk with our companion bot through the exhibition halls.",
    stopT: 0.0,
    botPos: [0.2, 0, 4.2],
    botRotY: 0.22,
  },
  {
    id: "room1-stage",
    short: "Stage",
    roomLabel: "Room I · Stage Hall",
    title: "Keynote & Podium",
    subtitle: "Opening keynotes and packed auditorium sessions welcoming student innovators.",
    stopT: 0.21,
    botPos: [-1.85, 0, -5.6],
    botRotY: -Math.PI * 0.42,
    focusExhibitId: "cydro-stage",
  },
  {
    id: "room1-mentors",
    short: "Mentors",
    roomLabel: "Room I · Stage Hall",
    title: "Live Tech Deep-Dives",
    subtitle: "Hands-on Jetpack Compose sessions and live system architecture on the board.",
    stopT: 0.36,
    botPos: [1.85, 0, -7.8],
    botRotY: Math.PI * 0.42,
    focusExhibitId: "cydro-compose",
  },
  {
    id: "room1-chamber",
    short: "Chamber",
    roomLabel: "Room I · Archway",
    title: "Mystery & Honor",
    subtitle: "From Chamber of Secrets briefings to thanking guest speakers before entering Room II.",
    stopT: 0.50,
    botPos: [-1.4, 0, -13.4],
    botRotY: -Math.PI * 0.38,
    focusExhibitId: "cos-speaker",
  },
  {
    id: "room2-labs",
    short: "Labs",
    roomLabel: "Room II · Community Hall",
    title: "Participants & Q&A",
    subtitle: "Full coding aisles, open-mic participant dialogues, and live mentor troubleshooting.",
    stopT: 0.65,
    botPos: [-2.15, 0, -24.4],
    botRotY: -Math.PI * 0.42,
    focusExhibitId: "cydro-crowd",
  },
  {
    id: "room2-community",
    short: "Teams",
    roomLabel: "Room II · Community Hall",
    title: "Teamwork & Energy",
    subtitle: "Collaborative sprints, check-in buzz, and candid smiles across UEM Kolkata.",
    stopT: 0.80,
    botPos: [2.15, 0, -25.4],
    botRotY: Math.PI * 0.42,
    focusExhibitId: "cos-collab",
  },
  {
    id: "room2-finale",
    short: "GGSC Wall",
    roomLabel: "Room II · Grand Wall",
    title: "Built By Students",
    subtitle: "One community of builders, mentors, and friends captured together at UEM Kolkata.",
    stopT: 0.96,
    botPos: [-2.6, 0, -30.8],
    botRotY: Math.PI * 0.25,
    focusExhibitId: "ggsc-family-finale",
  },
];

// Suppress unused import TS check if needed while keeping all 14 photos accounted cleanly:
export const ALL_GALLERY_COUNT = GALLERY_EXHIBITS.length;
