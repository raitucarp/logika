"use client";

import React, { useMemo } from "react";
import katex from "katex";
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
function useKatexMarkup(tex: string, isDisplay: boolean) {
  return useMemo(() => {
    const katexOptions = { displayMode: isDisplay, throwOnError: false, strict: false, macros: OPENLOGIC_MACROS };
    try {
      return katex.renderToString(tex, katexOptions);
    } catch {
      return tex;
    }
  }, [tex, isDisplay]);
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
