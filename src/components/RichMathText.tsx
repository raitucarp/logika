"use client";

import React from "react";
import {
  INLINE_MATH_PATTERN,
  TOKEN_SPLIT_PATTERN,
  normalizeInlineLatex,
} from "./math/latex-normalizer";

function renderSubSup(tok: string, keyPrefix: string): React.ReactNode {
  const bigIdx = tok.match(/^([⋃⋂])_\{([^}]+)\}$/);
  if (bigIdx) {
    return (
      <span key={keyPrefix} className="inline-flex items-baseline">
        <span className="font-bold text-rose-700 dark:text-rose-300">{bigIdx[1]}</span>
        <sub className="text-[0.72em] text-cyan-800 dark:text-teal-300 ml-0.5">{bigIdx[2]}</sub>
      </span>
    );
  }
  const subMatch = tok.match(/^([A-Za-z])_([A-Za-z0-9]+)$/);
  if (subMatch) {
    return (
      <span key={keyPrefix}>
        <span className="italic font-semibold text-cyan-800 dark:text-teal-300">{subMatch[1]}</span>
        <sub className="text-[0.72em] text-emerald-800 dark:text-emerald-300">{subMatch[2]}</sub>
      </span>
    );
  }
  const supMatch = tok.match(/^([A-Za-zℕℤℚℝ𝔹])\^([ωn+\d]+)$/u);
  if (supMatch) {
    return (
      <span key={keyPrefix}>
        <span className="font-semibold text-violet-800 dark:text-purple-300">{supMatch[1]}</span>
        <sup className="text-[0.75em] text-amber-800 dark:text-amber-300">{supMatch[2]}</sup>
      </span>
    );
  }
  const starMatch = tok.match(/^([A-Za-z𝔹])\*$/u);
  if (starMatch) {
    return (
      <span key={keyPrefix}>
        <span className="font-semibold text-violet-800 dark:text-purple-300">{starMatch[1]}</span>
        <sup className="text-[0.8em] text-amber-800 dark:text-amber-300">*</sup>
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
      return <span key={i} className="font-semibold text-emerald-800 dark:text-emerald-300">{tok}</span>;
    }
    if (/^[\{\}\(\)\|]$/.test(tok)) {
      return <span key={i} className="font-semibold text-amber-800 dark:text-amber-300">{tok}</span>;
    }
    if (/^[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×≤≥<]$/.test(tok)) {
      return <span key={i} className="font-semibold text-rose-700 dark:text-rose-300">{tok}</span>;
    }
    if (/^[∀∃℘φ∅Λℕℤℚℝ𝔹π∞]$/u.test(tok)) {
      return <span key={i} className="font-semibold text-violet-800 dark:text-purple-300">{tok}</span>;
    }
    if (/^[A-Za-z]$/.test(tok)) {
      return <span key={i} className="italic font-semibold text-cyan-800 dark:text-teal-300">{tok}</span>;
    }
    return <span key={i} className="text-[var(--ink-primary)]">{tok}</span>;
  });
}

export function RichMathText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(INLINE_MATH_PATTERN);
  const pillStyle = {
    backgroundColor: "color-mix(in srgb, var(--bg-elevated) 88%, transparent)",
    border: "1px solid var(--border-hairline)",
    color: "var(--ink-primary)",
  };
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code key={idx} className="font-mono-code text-[0.9em] rounded-md px-1.5 py-0.5 text-cyan-800 dark:text-teal-300" style={pillStyle}>
                {part.slice(1, -1)}
              </code>
            );
          }
          const isCompact = part.length <= 14 && !/\s{2,}/.test(part);
          return (
            <code
              key={idx}
              className={`font-mono-code text-[0.91em] rounded-md px-1.5 py-0.5 ${
                isCompact ? "whitespace-nowrap" : "whitespace-normal [overflow-wrap:anywhere]"
              }`}
              style={pillStyle}
            >
              {highlightMathTokens(part)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
