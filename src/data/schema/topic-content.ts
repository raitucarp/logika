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
  ExtLabConfig,
  ImportantSetsLabConfig,
  LabChallengeConfig,
  QuickDemoData,
  SourceExcerptItem,
  SubsetsLabConfig,
  UnionsLabConfig,
} from "./interactive-items";
import type { PairsLabConfig } from "./pairs-lab";
import type { RussellLabConfig } from "./russell-lab";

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
  interactive: {
    intro: string;
    guideSummary: string;
    challenge?: LabChallengeConfig;
    extensionality?: ExtLabConfig;
    subsets?: SubsetsLabConfig;
    importantSets?: ImportantSetsLabConfig;
    unions?: UnionsLabConfig;
    pairs?: PairsLabConfig;
    russell?: RussellLabConfig;
  };
  shortStory: {
    title: string;
    subtitle: string;
    setting: string;
    bgImage: string;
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
  assembly: {
    productName: string;
    productSubtitle: string;
    serialCode: string;
    difficulty: string;
    estimatedMinutes: number;
    stageVariant?: AssemblyStageVariant;
    stageTitle?: string;
    parts3d?: AssemblyPart3D[];
    partsList: { code: string; name: string; qty: string; conceptMatch: string }[];
    steps: AssemblyStep[];
  };
  guidedImagery: { title: string; intro: string; steps: GuidedImageryStep[] };
  animation: {
    title: string;
    subtitle: string;
    sceneLabels: string[];
    scenes: AnimationSceneData[];
    stageLabels?: Record<string, string>;
  };
  faq: { intro: string; items: FaqItem[] };
  learnMore: {
    introNote: string;
    blocks: LearnMoreBlock[];
    rawLatexSnippet: string;
    sourceExcerpts?: SourceExcerptItem[];
  };
}
