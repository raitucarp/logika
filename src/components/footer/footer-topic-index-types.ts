import { type ChapterNode, type PartNode } from "@/data/catalog";

export type SectionNumbers = Readonly<Record<string, number>>;

export interface NumberedChapter {
  readonly chapter: ChapterNode;
  readonly chapterNumber: number;
}

export interface IsLiveInput {
  readonly status: string;
}

export interface ChapterColumnProps extends NumberedChapter {
  readonly sectionNumbers: SectionNumbers;
}

export interface SoonChaptersProps {
  readonly soonChapters: readonly NumberedChapter[];
}

export interface PartBackdropProps {
  readonly heroImage?: string;
}

export interface IndexHeadingProps {
  readonly isFirstBand: boolean;
}

export interface PartBandProps {
  readonly part: PartNode;
  readonly isFirstBand: boolean;
  readonly sectionNumbers: SectionNumbers;
}
