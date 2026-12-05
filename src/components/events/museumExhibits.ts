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

export interface MuseumMoment {
  id: string;
  title: string;
  src: string;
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
}

// Hall layout shared by the 3D scene and the HUD
export const HALL = { half: 3.5, firstZ: -6.4, gap: 4.6, endZ: -39, posterH: 2.5 };

// Width / height of each poster file in src/assets/events/posters
const POSTER_ASPECT: Record<string, number> = {
  cydropreneur: 1080 / 1350,
  "chamber-of-secrets": 1002 / 1238,
  "game-night": 1034 / 1307,
  "coding-ninja": 1046 / 1401,
  "untold-perception": 1043 / 1272,
  mysticanvas: 1020 / 1279,
};

// Photos grouped by the event they belong to (taken from the file names)
const MOMENTS: Record<string, MuseumMoment[]> = {
  cydropreneur: [
    { id: "cydro-stage", title: "Stage", src: cydroStage },
    { id: "cydro-podium", title: "Podium", src: cydroPodium },
    { id: "cydro-compose", title: "Compose", src: cydroCompose },
    { id: "cydro-whiteboard", title: "Whiteboard", src: cydroWhiteboard },
    { id: "cydro-felicitation", title: "Felicitation", src: cydroFelicitation },
    { id: "cydro-crowd", title: "Crowd", src: cydroCrowd },
    { id: "cydro-qa-mentor", title: "Q&A with mentor", src: cydroQaMentor },
    { id: "cydro-mic", title: "Participant at the mic", src: cydroMic },
    { id: "cydro-smile", title: "Participants smiling", src: cydroSmile },
  ],
  "chamber-of-secrets": [
    { id: "cos-speaker", title: "Speaker", src: cosSpeaker },
    { id: "cos-collab", title: "Collaboration", src: cosCollab },
    { id: "cos-candid", title: "Participants, candid", src: cosCandid },
    { id: "cos-desk", title: "Desk with participants", src: cosDesk },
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
  side: index % 2 === 0 ? -1 : 1,
  z: HALL.firstZ - index * HALL.gap,
  aspect: POSTER_ASPECT[event.id] ?? 0.8,
  moments: MOMENTS[event.id] ?? [],
}));

// Last stop: the archive terminal on the end wall
const archive: MuseumExhibit = {
  id: "archive-terminal",
  index: posters.length,
  kind: "archive",
  event: null,
  side: 0,
  z: HALL.endZ + 1.4,
  aspect: 1,
  moments: [COMMUNITY_MOMENT],
};

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [...posters, archive];

export const ALL_MOMENTS: MuseumMoment[] = [...Object.values(MOMENTS).flat(), COMMUNITY_MOMENT];
