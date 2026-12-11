import augFundMyCrazyPoster from "../assets/ambassador/aug-fund-my-crazy.webp";
import sepCodingCompetitionPoster from "../assets/ambassador/sep-coding-competition.webp";
import octBuildYourFestStallPoster from "../assets/ambassador/oct-build-your-fest-stall.webp";

export interface AmbassadorStep {
  code: string;
  label: string;
  tool: string;
  detail: string;
}

export interface AmbassadorLead {
  name: string;
  meta: string;
}

export interface AmbassadorDrop {
  id: string;
  issue: string;
  month: string;
  shortMonth: string;
  category: "GSA Monthly Task" | "Campus Collaboration";
  title: string;
  quote: string;
  summary: string;
  schedule: string;
  venue: string;
  accent: string;
  poster: string;
  postUrl: string;
  tags: string[];
  perks: string[];
  steps: AmbassadorStep[];
  leadsTitle: string;
  leads: AmbassadorLead[];
}

export const AMBASSADOR_DROPS: AmbassadorDrop[] = [
  {
    id: "oct-fest-stall",
    issue: "01",
    month: "October 2026",
    shortMonth: "Oct ’26",
    category: "GSA Monthly Task",
    title: "Build Your Fest Stall",
    quote: "Ideas. Creativity. Impact. — Small Ideas, Big Impact.",
    summary:
      "Participants built a complete college fest stall brand from scratch—shaping the brand name, tagline, audience story, and visual booth layout before pitching it live.",
    schedule: "7 Oct 2026 · 9:30 PM",
    venue: "GSA Live Pitch Meeting · UEMK",
    accent: "#34A853",
    poster: octBuildYourFestStallPoster,
    postUrl: "https://www.instagram.com/p/DeKc4YIIxSl/",
    tags: ["#GoogleStudentAmbassador", "#GSA2026", "#TeamGemini"],
    perks: [
      "Pixel Phone · Best Submission",
      "Google Certificate · All Participants",
      "Winning Cert Issued by Google",
    ],
    steps: [
      {
        code: "01",
        label: "Brand Pitch Doc",
        tool: "Gemini Chat",
        detail: "Craft the stall name, tagline, problem statement, and target audience inside Gemini Chat.",
      },
      {
        code: "02",
        label: "Stall Visualisation",
        tool: "Nano Banana",
        detail: "Visualise how the booth looks on fest day—setup, signage, banners, and table branding.",
      },
      {
        code: "03",
        label: "Live GSA Pitch",
        tool: "GSA Meeting",
        detail: "Present the full stall concept at the October 7 GSA meeting to compete for Google perks.",
      },
    ],
    leadsTitle: "Google Student Ambassadors",
    leads: [
      { name: "Pallabi Roy", meta: "GID 3583" },
      { name: "Mayank Kumar Sharma", meta: "GID 1946" },
    ],
  },
  {
    id: "sep-coding-comp",
    issue: "02",
    month: "September 2026",
    shortMonth: "Sep ’26",
    category: "Campus Collaboration",
    title: "Coding Competition 2026",
    quote: "Think. Code. Solve. Win. — Any Language. Real Problems.",
    summary:
      "A two-day campus algorithmic showdown co-hosted by GGSC UEMK with the Dept. of CST, CSIT, CSE(CS), CSE(NW), and the Innovation IEDC Lab at CCFL3 Lab.",
    schedule: "21 & 24 Sep 2026 · 4:10 PM",
    venue: "CCFL3 Lab · UEM Kolkata",
    accent: "#FBBC05",
    poster: sepCodingCompetitionPoster,
    postUrl: "https://www.instagram.com/p/DdS_YrIT85J/",
    tags: ["#CodingCompetition", "#GGSCUEMK", "#IEDCLab"],
    perks: [
      "Top Winner Prizes",
      "Participation Certificates",
      "Open to All UEMK Students",
    ],
    steps: [
      {
        code: "01",
        label: "Open-Language Entry",
        tool: "Any Stack",
        detail: "Students competed across C++, Java, Python, and preferred languages with zero track barriers.",
      },
      {
        code: "02",
        label: "Two-Day Lab Rounds",
        tool: "CCFL3 Lab",
        detail: "Rescheduled rounds ran across September 21 and 24 starting 4:10 PM inside CCFL3 Lab.",
      },
      {
        code: "03",
        label: "Solve & Win",
        tool: "IEDC × GGSC",
        detail: "Evaluated on problem-solving speed and clean logic, awarding prizes and certificates.",
      },
    ],
    leadsTitle: "Faculty Coordinators",
    leads: [
      { name: "Prof. Pradipta Sarkar", meta: "Faculty" },
      { name: "Prof. Rajarshi Mukhopadhyay", meta: "Faculty" },
      { name: "Prof. Kamalika Bhowal", meta: "Faculty" },
    ],
  },
  {
    id: "aug-fund-my-crazy",
    issue: "03",
    month: "August 2026",
    shortMonth: "Aug ’26",
    category: "GSA Monthly Task",
    title: "Fund My Crazy: Build Night",
    quote: "Got an Idea? Make it Bigger. — Think bold. Create with Gemini.",
    summary:
      "An energetic AI build night challenging students to turn everyday city friction into bold product concepts—ideated with Gemini, visualised with Nano Banana, and pitched in 60 seconds.",
    schedule: "30 Aug 2026 · Build Night",
    venue: "East Region × Team Gemini",
    accent: "#4285F4",
    poster: augFundMyCrazyPoster,
    postUrl: "https://www.instagram.com/p/Dcqj31CzXJa/",
    tags: ["#FundMyCrazy", "#GoogleStudentAmbassador", "#GSA2026"],
    perks: [
      "₹1 Crore National Pool · Top 10",
      "Chance to Win Google Pixel",
    ],
    steps: [
      {
        code: "01",
        label: "Concept Sprint",
        tool: "Google Gemini",
        detail: "Transform a real everyday urban problem into a focused, AI-powered startup pitch.",
      },
      {
        code: "02",
        label: "Visual Prototype",
        tool: "Nano Banana",
        detail: "Render crisp product visuals so the audience can see the idea come alive immediately.",
      },
      {
        code: "03",
        label: "60-Second Pitch",
        tool: "Live Vote",
        detail: "Deliver a crisp 60-second pitch and let the room vote—Would Fund or Wouldn't Fund?",
      },
    ],
    leadsTitle: "Google Student Ambassadors",
    leads: [
      { name: "Pallabi Roy", meta: "GID 3583" },
      { name: "Mayank Kumar Sharma", meta: "GID 1946" },
    ],
  },
];
