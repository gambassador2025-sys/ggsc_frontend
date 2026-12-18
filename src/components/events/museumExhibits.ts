import { ARCHIVE_EVENTS, FEATURED_EVENTS, type EventItem } from "../../data/eventsData";
import cydroStage from "../../assets/gallery/00-hero-cydropreneur-stage.webp";
import groupStage from "../../assets/gallery/00-hero-group-stage.webp";
import cydroCrowd from "../../assets/gallery/01-cydropreneur-crowd.webp";
import cydroCompose from "../../assets/gallery/02-cydropreneur-compose.webp";
import cosSpeaker from "../../assets/gallery/03-cos-speaker.webp";
import cydroWhiteboard from "../../assets/gallery/04-cydropreneur-whiteboard.webp";
import cosCollab from "../../assets/gallery/05-cos-collaboration.webp";
import cydroQaMentor from "../../assets/gallery/06-cydropreneur-qa-mentor.webp";
import cydroPodium from "../../assets/gallery/07-cydropreneur-podium.webp";
import cosCandid from "../../assets/gallery/08-cos-participants-candid.webp";
import cydroMic from "../../assets/gallery/09-cydropreneur-participant-mic.webp";
import cydroFelicitation from "../../assets/gallery/10-cydropreneur-felicitation.webp";
import cydroSmile from "../../assets/gallery/11-cydropreneur-participants-smile.webp";
import cosDesk from "../../assets/gallery/12-cos-desk-participants.webp";
import mystiAnweeksha from "../../assets/gallery/13-mysticanvas-anweeksha.webp";
import mystiAnwesha from "../../assets/gallery/14-mysticanvas-anwesha.webp";
import mystiSaudamini from "../../assets/gallery/15-mysticanvas-saudamini.webp";
import mystiSayanjit from "../../assets/gallery/16-mysticanvas-sayanjit.webp";
import gameGridlock from "../../assets/gallery/17-gamenight-gridlock.webp";
import gameLadderpunk from "../../assets/gallery/18-gamenight-ladderpunk.webp";
import gameDeepsea from "../../assets/gallery/19-gamenight-deepsea.webp";
import gameCosmic from "../../assets/gallery/20-gamenight-cosmic.webp";
import cosHallDiscussion from "../../assets/gallery/21-cos-hall-discussion.webp";
import cosClueSolving from "../../assets/gallery/22-cos-clue-solving.webp";
import cydroSpeakerInitiatives from "../../assets/gallery/23-cydropreneur-speaker-initiatives.webp";
import cydroFiresideMic from "../../assets/gallery/24-cydropreneur-fireside-mic.webp";
import cydroEventDesk from "../../assets/gallery/25-cydropreneur-event-desk.webp";
import cydroStartupTalk from "../../assets/gallery/26-cydropreneur-startup-talk.webp";
import cydroHandsOnMentor from "../../assets/gallery/27-cydropreneur-hands-on-mentor.webp";
import cydroAudienceMic from "../../assets/gallery/28-cydropreneur-audience-mic.webp";

export interface MuseumMoment {
  id: string;
  title: string;
  src: string;
}

export interface RoomStoryStop {
  id: string;
  t: number;
  roomIndex: number;
  wallSide: -1 | 0 | 1;
  exhibitIndex?: number;
  speakerLabel: string;
  thought: string;
  actionHint?: string;
}

export interface MuseumExhibit {
  id: string;
  index: number;
  kind: "poster" | "archive";
  event: EventItem | null;
  side: -1 | 0 | 1;
  z: number;
  aspect: number;
  moments: MuseumMoment[];
  plaqueCards?: Array<{ eyebrow: string; heading: string; bullets: string[] }>;
}

// 6 connected rooms (each 12m deep, 8.4m wide) + Foyer (0..9) + Finale Terminal wall (-75)
export const HOUSE = {
  roomCount: 6,
  roomW: 8.4,
  roomD: 12.0,
  wallH: 4.9,
  archHalfW: 1.55,
  archH: 3.55,
  posterH: 2.35,
  endZ: -75.0,
};

// Backwards-compatible alias for any shared helpers
export const HALL = {
  half: HOUSE.roomW / 2,
  firstZ: -3.6,
  gap: HOUSE.roomD,
  endZ: HOUSE.endZ,
  posterH: HOUSE.posterH,
};

const POSTER_ASPECT: Record<string, number> = {
  cydropreneur: 1080 / 1350,
  "chamber-of-secrets": 1002 / 1238,
  "game-night": 1034 / 1307,
  "coding-ninja": 1046 / 1401,
  "untold-perception": 1043 / 1272,
  mysticanvas: 1020 / 1279,
};

const MOMENTS: Record<string, MuseumMoment[]> = {
  cydropreneur: [
    { id: "cydro-stage", title: "Keynote Stage", src: cydroStage },
    { id: "cydro-podium", title: "Podium Welcome", src: cydroPodium },
    { id: "cydro-felicitation", title: "Guest Felicitation", src: cydroFelicitation },
    { id: "cydro-crowd", title: "Packed Coding Hall", src: cydroCrowd },
    { id: "cydro-hands-on", title: "Hands-On Code Review", src: cydroHandsOnMentor },
    { id: "cydro-mic", title: "Participant on Mic", src: cydroMic },
    { id: "cydro-whiteboard", title: "Whiteboard Architecture", src: cydroWhiteboard },
    { id: "cydro-qa-mentor", title: "1-on-1 Mentor Q&A", src: cydroQaMentor },
    { id: "cydro-compose", title: "Business Model Canvas", src: cydroCompose },
    { id: "cydro-smile", title: "Team & Participants", src: cydroSmile },
    { id: "cydro-speaker-initiatives", title: "Guest Speaker Session", src: cydroSpeakerInitiatives },
    { id: "cydro-fireside", title: "Stage Fireside Q&A", src: cydroFiresideMic },
    { id: "cydro-desk", title: "Cydropreneur Desk", src: cydroEventDesk },
    { id: "cydro-startup", title: "Startup Journey Talk", src: cydroStartupTalk },
    { id: "cydro-audience-mic", title: "Open Mic Dialogue", src: cydroAudienceMic },
  ],
  "chamber-of-secrets": [
    { id: "cos-speaker", title: "Cipher Briefing", src: cosSpeaker },
    { id: "cos-collab", title: "Winner Felicitation", src: cosCollab },
    { id: "cos-candid", title: "CoS Team & Squads", src: cosCandid },
    { id: "cos-hall-discussion", title: "Mentor & Squads", src: cosHallDiscussion },
    { id: "cos-clue-solving", title: "Decoding Clues Together", src: cosClueSolving },
    { id: "cos-desk", title: "Registration Desk", src: cosDesk },
  ],
  "game-night": [
    { id: "game-gridlock", title: "Gridlock Protocol — Darshan Raj", src: gameGridlock },
    { id: "game-ladderpunk", title: "Ladderpunk 2099 — Soumyajit Ray", src: gameLadderpunk },
    { id: "game-deepsea", title: "Deep Sea Dash — Neha Chowdhury", src: gameDeepsea },
    { id: "game-cosmic", title: "Cosmic Arena — Hrishikesh Mehta", src: gameCosmic },
  ],
  mysticanvas: [
    { id: "mysti-anweeksha", title: "Durga AI — Anweeksha", src: mystiAnweeksha },
    { id: "mysti-anwesha", title: "Durga & AI — Anwesha Dutta", src: mystiAnwesha },
    { id: "mysti-saudamini", title: "Tech Mandala — Saudamini Roy", src: mystiSaudamini },
    { id: "mysti-sayanjit", title: "Cyber Circuit Trishul — Sayanjit Das", src: mystiSayanjit },
  ],
};

const PLAQUES: Record<string, Array<{ eyebrow: string; heading: string; bullets: string[] }>> = {
  "coding-ninja": [
    {
      eyebrow: "FORMAT · HACKERRANK SPRINT",
      heading: "Think · Code · Conquer",
      bullets: [
        "1-hour timed algorithmic duel (8 PM – 9 PM)",
        "Open across 1st to 3rd Year cohorts",
        "Focused on speed, logic & clean edge cases",
      ],
    },
    {
      eyebrow: "DEPARTMENTS · OCT 19, 2025",
      heading: "Lab 4 Arena",
      bullets: [
        "Co-hosted across CST, CSIT, CSE(NW) & CSE(CS)",
        "Live leaderboard submissions right to the buzzer",
        "Sharp problem-solving warm-up for campus coders",
      ],
    },
  ],
  "untold-perception": [
    {
      eyebrow: "THEME · VISUAL STORYTELLING",
      heading: "Visualisation of Six Senses",
      bullets: [
        "Translating sight, sound, touch & intuition into frames",
        "Submission window: Sept 26 – Oct 4, 2025",
        "Creative Hall showcase & Oct 11 results",
      ],
    },
    {
      eyebrow: "CRAFT · PERSPECTIVE",
      heading: "Beyond the Ordinary Lens",
      bullets: [
        "Invited student photographers to slow down & observe",
        "Judged on emotional depth, framing & concept",
        "Turned everyday campus moments into quiet stories",
      ],
    },
  ],
};

export const COMMUNITY_MOMENT: MuseumMoment = {
  id: "ggsc-group-stage",
  title: "GGSC group on stage",
  src: groupStage,
};

const EVENTS: EventItem[] = [...FEATURED_EVENTS, ...ARCHIVE_EVENTS];

const posters: MuseumExhibit[] = EVENTS.map((event, index) => ({
  id: event.id,
  index,
  kind: "poster",
  event,
  side: -1,
  z: -index * HOUSE.roomD - 3.6,
  aspect: POSTER_ASPECT[event.id] ?? 0.8,
  moments: MOMENTS[event.id] ?? [],
  plaqueCards: PLAQUES[event.id],
}));

const archive: MuseumExhibit = {
  id: "archive-terminal",
  index: posters.length,
  kind: "archive",
  event: null,
  side: 0,
  z: HOUSE.endZ + 1.4,
  aspect: 1,
  moments: [COMMUNITY_MOMENT],
};

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [...posters, archive];

export const EVENT_MOMENTS = MOMENTS;

export const ALL_MOMENTS: MuseumMoment[] = [
  ...MOMENTS.cydropreneur,
  ...MOMENTS["chamber-of-secrets"],
  ...MOMENTS["game-night"],
  ...MOMENTS.mysticanvas,
  COMMUNITY_MOMENT,
];

// Personalized organizer narration anchored directly over Geo's head along the scroll walkthrough
export const HOUSE_STOPS: RoomStoryStop[] = [
  {
    id: "foyer",
    t: 0.0,
    roomIndex: -1,
    wallSide: 0,
    speakerLabel: "Geo · GGSC Organizer",
    thought: "Hey there! Welcome to the GGSC House. Scroll gently and walk inside with me — every room ahead is a real event we built!",
  },
  // ROOM 1: CYDROPRENEUR (0.08 -> 0.21)
  {
    id: "r1-poster",
    t: 0.10,
    roomIndex: 0,
    wallSide: -1,
    exhibitIndex: 0,
    speakerLabel: "Room 01 · Cydropreneur",
    thought: "Welcome to Room 1 — Cydropreneur! Back on Aug 8, we packed FICCI Auditorium from 10 AM onwards mixing Android Studio, Gemini AI & pitching.",
    actionHint: "Click poster to inspect",
  },
  {
    id: "r1-stage",
    t: 0.15,
    roomIndex: 0,
    wallSide: 1,
    exhibitIndex: 0,
    speakerLabel: "Geo · Stage & Mentors",
    thought: "Right across here — live mentor sessions walking students through Jetpack Compose and system architecture on the whiteboard.",
    actionHint: "Click wall frame for photos",
  },
  {
    id: "r1-crowd",
    t: 0.19,
    roomIndex: 0,
    wallSide: -1,
    exhibitIndex: 0,
    speakerLabel: "Geo · Coding Aisles",
    thought: "And look at the crowd energy — laptops out, Q&A mics passing row to row. Ready? Let's walk through the arch to Room 2!",
  },
  // ROOM 2: CHAMBER OF SECRETS (0.22 -> 0.35)
  {
    id: "r2-poster",
    t: 0.24,
    roomIndex: 1,
    wallSide: -1,
    exhibitIndex: 1,
    speakerLabel: "Room 02 · Chamber of Secrets",
    thought: "Step into Room 2! On Feb 7, 2026 we turned UEM Kolkata into a real cipher trail — QR clues, riddles, and squads racing to unlock the vault.",
    actionHint: "Click poster to inspect",
  },
  {
    id: "r2-clues",
    t: 0.29,
    roomIndex: 1,
    wallSide: 1,
    exhibitIndex: 1,
    speakerLabel: "Geo · Campus Trail",
    thought: "Here on the wall — teams decoding clues together and discussing strategy right inside the hall!",
    actionHint: "Click frame to zoom",
  },
  {
    id: "r2-desk",
    t: 0.33,
    roomIndex: 1,
    wallSide: -1,
    exhibitIndex: 1,
    speakerLabel: "Geo · Headed Next",
    thought: "Loved watching every squad celebrate at check-in. Next arch ahead takes us into three wild nights at Game Night!",
  },
  // ROOM 3: GAME NIGHT (0.36 -> 0.49)
  {
    id: "r3-poster",
    t: 0.38,
    roomIndex: 2,
    wallSide: -1,
    exhibitIndex: 2,
    speakerLabel: "Room 03 · Game Night",
    thought: "Welcome to Room 3 — Game Night! From April 28th to 30th, teams battled across 6 stages: Start, Build, Debug, Strategy, Execute & Victory!",
    actionHint: "Click poster to inspect",
  },
  {
    id: "r3-builds",
    t: 0.43,
    roomIndex: 2,
    wallSide: 1,
    exhibitIndex: 2,
    speakerLabel: "Geo · Student Games",
    thought: "Look at these real student builds — Darshan's 'Gridlock Protocol' and Soumyajit's 'Ladderpunk 2099' reimagined Snake & Ladder!",
    actionHint: "Click screens to explore",
  },
  {
    id: "r3-arena",
    t: 0.47,
    roomIndex: 2,
    wallSide: -1,
    exhibitIndex: 2,
    speakerLabel: "Geo · Live Brackets",
    thought: "From Deep Sea Dash to Cosmic boards, even debugging became a spectator sport. Step into Room 4 for a pure coding sprint!",
  },
  // ROOM 4: CODING NINJA (0.50 -> 0.63)
  {
    id: "r4-poster",
    t: 0.52,
    roomIndex: 3,
    wallSide: -1,
    exhibitIndex: 3,
    speakerLabel: "Room 04 · Coding Ninja",
    thought: "Quiet focus in Room 4 — Coding Ninja! Oct 19, 2025 inside Lab 4: one electric 8 PM to 9 PM HackerRank sprint.",
    actionHint: "Click poster to inspect",
  },
  {
    id: "r4-plaque",
    t: 0.58,
    roomIndex: 3,
    wallSide: 1,
    exhibitIndex: 3,
    speakerLabel: "Geo · Logic Clash",
    thought: "1st through 3rd year students raced the clock — Think, Code, Conquer — climbing the live leaderboard right up to the buzzer!",
  },
  // ROOM 5: UNTOLD PERCEPTION (0.64 -> 0.77)
  {
    id: "r5-poster",
    t: 0.66,
    roomIndex: 4,
    wallSide: -1,
    exhibitIndex: 4,
    speakerLabel: "Room 05 · Untold Perception",
    thought: "Slow down as we enter Room 5 — Untold Perception. Running Sept 26 to Oct 4 inside Creative Hall, this room framed pure visual emotion.",
    actionHint: "Click poster to inspect",
  },
  {
    id: "r5-plaque",
    t: 0.72,
    roomIndex: 4,
    wallSide: 1,
    exhibitIndex: 4,
    speakerLabel: "Geo · Six Senses",
    thought: "Our theme was 'Visualisation of the Six Senses' — turning sight, sound, touch, and intuition into timeless frames before Oct 11 results!",
  },
  // ROOM 6: MYSTICANVAS (0.78 -> 0.91)
  {
    id: "r6-poster",
    t: 0.80,
    roomIndex: 5,
    wallSide: -1,
    exhibitIndex: 5,
    speakerLabel: "Room 06 · MystiCanvas",
    thought: "Our final event room — MystiCanvas! On Sept 24, 2025, student designers fused tech creativity with bold digital flyers.",
    actionHint: "Click poster to inspect",
  },
  {
    id: "r6-flyers1",
    t: 0.85,
    roomIndex: 5,
    wallSide: 1,
    exhibitIndex: 5,
    speakerLabel: "Geo · Student Flyers",
    thought: "Check out these real submitted flyers on the wall — Anweeksha & Anwesha blending Durga iconography with AI & neural circuits!",
    actionHint: "Click flyers to zoom",
  },
  {
    id: "r6-flyers2",
    t: 0.89,
    roomIndex: 5,
    wallSide: -1,
    exhibitIndex: 5,
    speakerLabel: "Geo · Design Finale",
    thought: "And Saudamini & Sayanjit's cyber-illustrated works right here! One last step ahead brings us to our Archive Finale.",
  },
  // ARCHIVE FINALE (0.89..1.00 — CRT zoom-through into #team)
  {
    id: "archive",
    t: 0.90,
    roomIndex: 6,
    wallSide: 0,
    exhibitIndex: 6,
    speakerLabel: "Finale · CRT Portal",
    thought: "That's all 6 GGSC event rooms! Keep scrolling straight into this glowing terminal to meet the builders behind the community.",
    actionHint: "Scroll into CRT to meet Team",
  },
];

export const ROOM_PILLS = [
  { id: "foyer", label: "Entrance", t: 0.0, color: "#c9a24a" },
  { id: "cydropreneur", label: "01 Cydro", t: 0.10, color: "#4285F4" },
  { id: "chamber-of-secrets", label: "02 Chamber", t: 0.24, color: "#D4AF37" },
  { id: "game-night", label: "03 Game", t: 0.38, color: "#34A853" },
  { id: "coding-ninja", label: "04 Coding", t: 0.52, color: "#4285F4" },
  { id: "untold-perception", label: "05 Untold", t: 0.66, color: "#EA4335" },
  { id: "mysticanvas", label: "06 Mysti", t: 0.80, color: "#c9a24a" },
  { id: "finale", label: "CRT Finale", t: 0.90, color: "#7fb8ff" },
];

// Monotonic scroll->tour LUT that dwells gently at each story stop while mapping room pills back to exact scrollY
const PAUSE_LUT = (() => {
  const N = 160;
  const stops = HOUSE_STOPS.map((s) => s.t);
  const raw = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) {
    const u = i / N;
    let dwell = 0;
    for (const st of stops) {
      const d = (u - st) / 0.022;
      dwell += Math.exp(-d * d);
    }
    raw[i] = raw[i - 1] + 1 / (1 + 2.6 * dwell);
  }
  const maxVal = raw[N];
  const lut = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) lut[i] = raw[i] / maxVal;
  return lut;
})();

export function sampleTourProgress(rawT: number) {
  const N = PAUSE_LUT.length - 1;
  const f = Math.min(1, Math.max(0, rawT)) * N;
  const i = Math.min(N - 1, Math.floor(f));
  return PAUSE_LUT[i] + (PAUSE_LUT[i + 1] - PAUSE_LUT[i]) * (f - i);
}

export function rawProgressForTourT(targetT: number) {
  const N = PAUSE_LUT.length - 1;
  const t = Math.min(1, Math.max(0, targetT));
  for (let i = 0; i < N; i++) {
    if (t <= PAUSE_LUT[i + 1]) {
      const span = Math.max(1e-6, PAUSE_LUT[i + 1] - PAUSE_LUT[i]);
      return (i + (t - PAUSE_LUT[i]) / span) / N;
    }
  }
  return 1;
}
