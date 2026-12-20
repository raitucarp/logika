import type { LearnMoreBlock, SourceExcerptItem } from "@/data/topic-schema";

export interface ExcerptPieceProps {
  readonly piece: string;
}

export interface ExcerptTextProps {
  readonly text: string;
}

export type FormulaTone = "compact" | "surface";

export interface BlockFormulaProps {
  readonly formula?: string;
  readonly tone?: FormulaTone;
}

export interface SourceExcerptProps {
  readonly excerpt: SourceExcerptItem;
}

export interface SourceExcerptsProps {
  readonly excerpts: readonly SourceExcerptItem[];
  readonly isShown: boolean;
}

export interface BlockTitleProps {
  readonly title?: string;
  readonly badge: string;
}

export interface BlockTagProps {
  readonly tag?: string;
}

export interface LearnBlockProps {
  readonly block: LearnMoreBlock;
}
