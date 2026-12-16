"use client";

import React from "react";
import {
  INLINE_MATH_PATTERN,
  TOKEN_SPLIT_PATTERN,
  normalizeInlineLatex,
} from "./math/latex-normalizer";
import { richMath } from "./RichMathText.styles";

const t = richMath.token;

function renderSubSup(tok: string, keyPrefix: string): React.ReactNode {
  const bigIdx = tok.match(/^([⋃⋂])_\{([^}]+)\}$/);
  if (bigIdx) {
    return (
      <span key={keyPrefix} className="inline-flex items-baseline">
        <span className={t({ tone: "operator", weight: "bold" })}>{bigIdx[1]}</span>
        <sub className={t({ tone: "index", weight: "normal", script: "sub", className: "ml-0.5" })}>{bigIdx[2]}</sub>
      </span>
    );
  }
  const subMatch = tok.match(/^(Id|\d+|[A-Za-z\])≡≢])_([A-Za-z0-9]+|[ℕℤℚℝ∼∽≎])$/u);
  if (subMatch) {
    return (
      <span key={keyPrefix}>
        <span className={t({ tone: "variable" })}>{subMatch[1]}</span>
        <sub className={t({ tone: "number", weight: "normal", script: "sub" })}>{subMatch[2]}</sub>
      </span>
    );
  }
  const supMatch = tok.match(/^([A-Za-zℕℤℚℝ𝔹]|\d+)\^([ωnkm+\d-]+)$/u);
  if (supMatch) {
    return (
      <span key={keyPrefix}>
        <span className={t({ tone: "symbol" })}>{supMatch[1]}</span>
        <sup className={t({ tone: "bracket", weight: "normal", script: "sup" })}>{supMatch[2]}</sup>
      </span>
    );
  }
  const starMatch = tok.match(/^([A-Za-z𝔹])\*$/u);
  if (starMatch) {
    return (
      <span key={keyPrefix}>
        <span className={t({ tone: "symbol" })}>{starMatch[1]}</span>
        <sup className={t({ tone: "bracket", weight: "normal", script: "star" })}>*</sup>
      </span>
    );
  }
  return null;
}

function highlightMathTokens(rawExpr: string): React.ReactNode[] {
  const tokens = normalizeInlineLatex(rawExpr).split(TOKEN_SPLIT_PATTERN);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    const special = renderSubSup(tok, `sp-${i}`);
    if (special) return special;
    if (tok === "len" || /^(?:√\d+|\d+[ⁿ⁰¹²³⁴]?)$/.test(tok)) {
      return <span key={i} className={t({ tone: "number" })}>{tok}</span>;
    }
    if (/^[\{\}\(\)\|⟨⟩‖⌈⌉]$/.test(tok)) {
      return <span key={i} className={t({ tone: "bracket" })}>{tok}</span>;
    }
    if (/^[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×·≤≥<¬∤≼⊑⋢≮↾∘≈≉≺⋠⪯↦∼≁∽≎]$/.test(tok)) {
      return <span key={i} className={t({ tone: "operator" })}>{tok}</span>;
    }
    if (/^[∀∃℘φ∅Λℕℤℚℝ𝔹π∞]$/u.test(tok)) {
      return <span key={i} className={t({ tone: "symbol" })}>{tok}</span>;
    }
    if (/^(?:[A-Za-z]\u0304?|[αβγλεδℓ])$/u.test(tok)) {
      return <span key={i} className={t({ tone: "variable" })}>{tok}</span>;
    }
    return <span key={i} className={t({ tone: "plain", weight: "normal" })}>{tok}</span>;
  });
}

export function RichMathText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(INLINE_MATH_PATTERN);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code key={idx} className={richMath.code({ kind: "literal" })}>
                {part.slice(1, -1)}
              </code>
            );
          }
          const isCompact = part.length <= 14 && !/\s{2,}/.test(part);
          return (
            <code key={idx} className={richMath.code({ wrap: isCompact ? "nowrap" : "anywhere" })}>
              {highlightMathTokens(part)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
