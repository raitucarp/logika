/** Writes crossings and clues twice: Unicode for in-world signs, KaTeX for toasts. */
export interface Style {
  readonly leftAngle: string;
  readonly rightAngle: string;
  readonly leftBrace: string;
  readonly rightBrace: string;
  readonly hole: string;
  readonly dot: string;
  readonly quote: (word: string) => string;
}
