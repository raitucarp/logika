import React from "react";
import { MathTex } from "@/components/MathTex";
import { INLINE_MATH_PATTERN } from "@/components/math/latex-normalizer";
import { leavesRawLatex, renderPart } from "@/components/rich-math-text-parts";
import { endsWith, map, split, startsWith } from "lodash-es";

const DOLLAR = "$";
/** Inline KaTeX may break after a relation or an operator, so a long formula wraps with the sentence around it. */
const WRAPPING_FORMULA = "inline!";

interface GlossaryRichTextProps {
  readonly text: string;
  readonly className: string;
}

type TextSpanProps = React.PropsWithChildren<{ readonly className: string }>;

const TextSpan = ({ className, children }: TextSpanProps) => <span className={className}>{children}</span>;

const isDollarMath = (part: string) => startsWith(part, DOLLAR) && endsWith(part, DOLLAR);

/** The highlighter's piece, or KaTeX's for a `$…$` formula the highlighter would leave half in LaTeX source. */
const renderGlossaryPart = (part: string, partIndex: number): React.ReactNode => {
  const isMath = partIndex % 2 === 1;
  const isBeyondHighlighter = isMath && isDollarMath(part) && leavesRawLatex(part);
  if (!isBeyondHighlighter) return renderPart(part, partIndex);
  const tex = part.slice(1, -1);
  return <MathTex key={partIndex} tex={tex} className={WRAPPING_FORMULA} />;
};

/** Kamus prose with its formulas: the light highlighter where it suffices, KaTeX (already on every Kamus page) where it does not. */
export function GlossaryRichText({ text, className }: GlossaryRichTextProps) {
  const renderedParts = map(split(text, INLINE_MATH_PATTERN), renderGlossaryPart);
  return <TextSpan className={className}>{renderedParts}</TextSpan>;
}
