import type {
  AphorismItem,
  AssemblyStep,
  FablePage,
  FaqItem,
  GuidedImageryStep,
  LandingSectionBlock,
  LearnMoreBlock,
  PoemStanza,
  ShortStoryIntermezzo,
  ShortStoryMapping,
  SocraticTurn,
  SongSection,
  TexConceptItem,
  ThreadPost,
  VerseItem,
} from "./format-items";
import type {
  AnimationSceneData,
  AssemblyPart3D,
  AssemblyStageVariant,
  LabChallengeConfiguration,
  QuickDemoData,
  SourceExcerptItem,
} from "./interactive-items";
import type { TopicLabConfigs } from "./topic-labs";

/** The labs of the "interaktif" format. */
export type TopicInteractive = TopicLabConfigs & {
  intro: string;
  guideSummary: string;
  challenge?: LabChallengeConfiguration;
};

/** The model of the "rakit" format. */
export interface TopicAssembly {
  productName: string;
  productSubtitle: string;
  serialCode: string;
  difficulty: string;
  estimatedMinutes: number;
  stageVariant?: AssemblyStageVariant;
  stageTitle?: string;
  parts3d?: AssemblyPart3D[];
  partsList: { code: string; name: string; quantity: string; conceptMatch: string }[];
  steps: AssemblyStep[];
}

/** The scenes of the "animasi" format. */
export interface TopicAnimation {
  title: string;
  subtitle: string;
  sceneLabels: string[];
  scenes: AnimationSceneData[];
  stageLabels?: Record<string, string>;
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
  landing: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    heroImage: string;
    takeaways: { title: string; detail: string }[];
    openingAnecdote: { title: string; body: string };
    quickDemo?: QuickDemoData;
    sections: LandingSectionBlock[];
  };
  /** Absent while the topic's "interaktif" format is pending (see `pendingFormats` in the catalog). */
  interactive?: TopicInteractive;
  shortStory: {
    title: string;
    subtitle: string;
    setting: string;
    backgroundImage: string;
    paragraphs: string[];
    intermezzos: ShortStoryIntermezzo[];
    mappings: ShortStoryMapping[];
  };
  fabel: {
    title: string;
    subtitle: string;
    ageLabel: string;
    pages: FablePage[];
    moral: string;
  };
  poem: {
    title: string;
    subtitle: string;
    image: string;
    stanzas: PoemStanza[];
    literaryNote: string;
  };
  verse: {
    surahTitle: string;
    subtitle: string;
    invocation: string;
    verses: VerseItem[];
    closingReflection: string;
  };
  socratic: { title: string; setting: string; turns: SocraticTurn[] };
  thread: {
    authorName: string;
    authorHandle: string;
    authorBio: string;
    timestamp: string;
    posts: ThreadPost[];
  };
  aphorisms: { intro: string; items: AphorismItem[] };
  streamOfConsciousness: { title: string; subtitle: string; paragraphs: string[] };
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
  /** Absent while the topic's "rakit" format is pending. */
  assembly?: TopicAssembly;
  guidedImagery: { title: string; intro: string; steps: GuidedImageryStep[] };
  /** Absent while the topic's "animasi" format is pending. */
  animation?: TopicAnimation;
  faq: { intro: string; items: FaqItem[] };
  learnMore: {
    introNote: string;
    blocks: LearnMoreBlock[];
    rawLatexSnippet: string;
    sourceExcerpts?: SourceExcerptItem[];
  };
}
