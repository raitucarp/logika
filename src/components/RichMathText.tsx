"use client";

import React from "react";
import { INLINE_MATH_PATTERN } from "./math/latex-normalizer";
import type { RichMathTextProps } from "./rich-math-text-types";
import { renderPart } from "./rich-math-text-parts";
import { split, map } from "lodash-es";

type TextSpanProps = React.PropsWithChildren<{ readonly className: string }>;

const TextSpan = ({ className, children }: TextSpanProps) => <span className={className}>{children}</span>;

export function RichMathText({ text, className = "" }: RichMathTextProps) {
  const renderedParts = map(split(text, INLINE_MATH_PATTERN), renderPart);
  return <TextSpan className={className}>{renderedParts}</TextSpan>;
}
