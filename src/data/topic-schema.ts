import type { TexConceptItem } from "@/components/ConceptFootnote";

export interface LandingSectionBlock {
  id: string;
  badge: string; // e.g., "Definisi", "Contoh Awam", "Contoh Matematika", "Proposisi", "Latihan"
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
  choices?: {
    label: string;
    nextId: string;
    insight: string;
  }[];
  nextId?: string;
}

export interface ThreadReply {
  handle: string;
  displayName: string;
  time: string;
  text: string;
  nestedReply?: {
    handle: string;
    displayName: string;
    time: string;
    text: string;
  };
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
  label: string; // Intro, Bait 1, Sarilagu (Chorus), Bait 2, Titilagu (Bridge), Outro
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
  durationSec: number;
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

export interface TopicContent {
  sectionId: string;
  slug: string;
  partSlug: string;
  chapterSlug: string;
  title: string;
  originalTitle: string;
  texPath: string;
  githubUrl: string;
  concepts: TexConceptItem[];

  // 1. Landing Page
  landing: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    heroImage: string;
    takeaways: { title: string; detail: string }[];
    openingAnecdote: { title: string; body: string };
    sections: LandingSectionBlock[];
  };

  // 2. Interactive Lab (keyed by slug for custom 3D & interactive labs)
  interactive: {
    intro: string;
    guideSummary: string;
  };

  // 3. Short Story (~5000 words Indonesian literature)
  shortStory: {
    title: string;
    subtitle: string;
    setting: string;
    bgImage: string;
    paragraphs: string[];
    intermezzos: ShortStoryIntermezzo[];
    mappings: ShortStoryMapping[];
  };

  // 4. Fabel (< 7 years picture book)
  fabel: {
    title: string;
    subtitle: string;
    ageLabel: string;
    pages: FablePage[];
    moral: string;
  };

  // 5. Poem
  poem: {
    title: string;
    subtitle: string;
    image: string;
    stanzas: PoemStanza[];
    literaryNote: string;
  };

  // 6. Verse / Kitab Alegoris
  verse: {
    surahTitle: string;
    subtitle: string;
    invocation: string;
    verses: VerseItem[];
    closingReflection: string;
  };

  // 7. Socratic Dialogue
  socratic: {
    title: string;
    setting: string;
    turns: SocraticTurn[];
  };

  // 8. Thread (X / Threads)
  thread: {
    authorName: string;
    authorHandle: string;
    authorBio: string;
    timestamp: string;
    posts: ThreadPost[];
  };

  // 9. Aphorisms
  aphorisms: {
    intro: string;
    items: AphorismItem[];
  };

  // 10. Stream of Consciousness (2-3 long paragraphs)
  streamOfConsciousness: {
    title: string;
    subtitle: string;
    paragraphs: string[];
  };

  // 11. Song Lyrics (Spotify style)
  song: {
    title: string;
    artist: string;
    album: string;
    tempo: string;
    keySignature: string;
    coverImage: string;
    gradientFrom: string;
    gradientTo: string;
    sections: SongSection[];
    musicalNote: string;
  };

  // 12. Panduan Rakit & Bedah Objek (Organic / Craft / Everyday Analogy)
  assembly: {
    productName: string;
    productSubtitle: string;
    serialCode: string;
    difficulty: string;
    estimatedMinutes: number;
    partsList: { code: string; name: string; qty: string; conceptMatch: string }[];
    steps: AssemblyStep[];
  };

  // 13. Guided Imagery
  guidedImagery: {
    title: string;
    intro: string;
    steps: GuidedImageryStep[];
  };

  // 14. Remotion Math Animation
  animation: {
    title: string;
    subtitle: string;
    sceneLabels: string[];
  };

  // 15. FAQ (15+ questions)
  faq: {
    intro: string;
    items: FaqItem[];
  };

  // 16. Learn More (Faithful translation + LaTeX)
  learnMore: {
    introNote: string;
    blocks: LearnMoreBlock[];
    rawLatexSnippet: string;
  };
}
