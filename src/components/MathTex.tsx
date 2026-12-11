"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathTexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

const OPENLOGIC_MACROS: Record<string, string> = {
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

export function MathTex({ tex, display = false, className = "" }: MathTexProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        macros: OPENLOGIC_MACROS,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  if (display) {
    return (
      <div
        className={`katex-syntax my-2 overflow-x-auto py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`katex-syntax inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
