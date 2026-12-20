import type { TexConceptItem } from "@/components/ConceptFootnote";

export interface LandingSectionBlock {
  id: string;
  badge: string;
  title: string;
  analogy: string;
  explanation: string;
  anecdote?: string;
  formula?: string;
  formulaCaption?: string;
  image?: string;
  imageCaption?: string;
}

export interface ShortStoryIntermezzo {
  afterParagraphIndex: number;
  image: string;
  caption: string;
  quote: string;
}

export interface ShortStoryMapping {
  storyElement: string;
  texConcept: string;
  formula?: string;
  explanation: string;
}

export interface FablePage {
  pageNumber: number;
  title: string;
  text: string;
  image: string;
  parentTip: string;
}

export interface PoemStanza {
  lines: string[];
}

export interface VerseItem {
  number: number;
  text: string;
  gloss: string;
}

export interface SocraticTurn {
  id: string;
  speaker: "Sokrates" | "Murid";
  text: string;
  choices?: { label: string; nextId: string; insight: string }[];
  nextId?: string;
}

export interface ThreadReply {
  handle: string;
  displayName: string;
  time: string;
  text: string;
  nestedReply?: { handle: string; displayName: string; time: string; text: string };
}

export interface ThreadPost {
  index: number;
  text: string;
  formula?: string;
  likes: string;
  reposts: string;
  reply?: ThreadReply;
}

export interface AphorismItem {
  number: string;
  text: string;
  resonance: string;
}

export interface SongSection {
  label: string;
  rhymePattern: string;
  lines: string[];
}

export interface AssemblyStep {
  stepNumber: number;
  title: string;
  partsUsed: string[];
  instruction: string;
  tip: string;
  formula?: string;
}

export interface GuidedImageryStep {
  stepNumber: number;
  title: string;
  durationSeconds: number;
  prompt: string;
  sensoryCue: string;
  image?: string;
  conceptAnchor: string;
}

export interface FaqItem {
  id: string;
  category: "Dasar" | "Analogi" | "Notasi & Rumus" | "Jebakan Umum" | "Lanjutan";
  question: string;
  answer: string;
  formula?: string;
}

export interface LearnMoreBlock {
  kind: "paragraph" | "explain" | "defn" | "ex" | "prop" | "prob";
  title?: string;
  tag?: string;
  body: string;
  formula?: string;
}

export type { TexConceptItem };
