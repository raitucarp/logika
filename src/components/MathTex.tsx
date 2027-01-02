"use client";

import React, { useMemo } from "react";
import katex from "katex";
import { memoize } from "lodash-es";
import { mathTex, type MathTone } from "./MathTex.styles";

interface MathTexProps {
  readonly tex: string;
  readonly display?: boolean;
  /** `inherit` suits coloured surfaces, where the syntax colours would not be readable. */
  readonly tone?: MathTone;
  readonly className?: string;
}

export const OPENLOGIC_MACROS: Record<string, string> = {
  "\\Setabs": "\\{\\, #1 \\mid #2 \\,\\}",
  "\\Pow": "\\wp(#1)",
  "\\lif": "\\rightarrow",
  "\\liff": "\\leftrightarrow",
  "\\lnot": "\\neg",
  "\\land": "\\wedge",
  "\\lor": "\\vee",
  "\\Nat": "\\mathbb{N}",
  "\\Int": "\\mathbb{Z}",
  "\\Rat": "\\mathbb{Q}",
  "\\Real": "\\mathbb{R}",
  "\\Bin": "\\mathbb{B}",
  "\\PosInt": "\\mathbb{Z}^+",
  "\\len": "\\operatorname{len}",
};

/** KaTeX's markup for the formula, or the source text if KaTeX cannot read it at all. */
function renderKatexMarkup(tex: string, isDisplay: boolean) {
  const katexOptions = { displayMode: isDisplay, throwOnError: false, strict: false, macros: OPENLOGIC_MACROS };
  try {
    return katex.renderToString(tex, katexOptions);
  } catch {
    return tex;
  }
}

const formulaKeyOf = (tex: string, isDisplay: boolean) => `${isDisplay ? "block" : "inline"}\u0000${tex}`;

/**
 * The same formula turns up on many pages (the topic, its formats, the footer of the glossary), and the static export
 * renders thousands of pages in a few long-lived workers, so each formula is drawn once per worker and then reused.
 */
const renderCachedKatexMarkup = memoize(renderKatexMarkup, formulaKeyOf);

function useKatexMarkup(tex: string, isDisplay: boolean) {
  return useMemo(() => renderCachedKatexMarkup(tex, isDisplay), [tex, isDisplay]);
}

interface KatexBoxProps {
  readonly className: string;
  readonly markup: { readonly __html: string };
}

const BlockMath = ({ className, markup }: KatexBoxProps) => (
  <div className={className} dangerouslySetInnerHTML={markup} />
);

const InlineMath = ({ className, markup }: KatexBoxProps) => (
  <span className={className} dangerouslySetInnerHTML={markup} />
);

export function MathTex({ tex, display: isDisplay = false, tone = "syntax", className = "" }: MathTexProps) {
  const katexMarkup = useKatexMarkup(tex, isDisplay);
  const innerMarkup = { __html: katexMarkup };
  if (isDisplay) {
    const blockClassName = mathTex({ tone, display: true, className });
    return <BlockMath className={blockClassName} markup={innerMarkup} />;
  }
  const inlineClassName = mathTex({ tone, className });
  return <InlineMath className={inlineClassName} markup={innerMarkup} />;
}
