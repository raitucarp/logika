"use client";

import { INLINE_MATH_PATTERN } from "./math/latex-normalizer";
import type { RichMathTextProps } from "./rich-math-text-types";
import { renderPart } from "./rich-math-text-parts";

export function RichMathText({ text, className = "" }: RichMathTextProps) {
  const renderedParts = text.split(INLINE_MATH_PATTERN).map(renderPart);
  return <span className={className}>{renderedParts}</span>;
}
