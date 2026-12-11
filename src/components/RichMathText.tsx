"use client";

import React from "react";

/**
 * RichMathText:
 * Detects ALL inline mathematical expressions in prose (sets, unions, intersections,
 * generalized/indexed unions & intersections like ⋃_{i ∈ I} A_i, set differences A \ B,
 * number sets ℕ ℤ ℤ⁺ ℚ ℝ 𝔹 𝔹*, infinite strings A^ω, len(x), bounded quantifiers,
 * fractions m/n, √2, π, inline $...$ LaTeX snippets, and backtick code) and renders them
 * with vivid semantic syntax highlighting and clean HTML sub/superscripts (NEVER raw LaTeX).
 */

function normalizeInlineLatex(raw: string): string {
  return raw
    .replace(/^\$|\$$/g, "")
    .replace(/\\mathbb\{N\}/g, "ℕ")
    .replace(/\\mathbb\{Z\}\^\{?\+\}?/g, "ℤ⁺")
    .replace(/\\mathbb\{Z\}/g, "ℤ")
    .replace(/\\mathbb\{Q\}/g, "ℚ")
    .replace(/\\mathbb\{R\}/g, "ℝ")
    .replace(/\\mathbb\{B\}/g, "𝔹")
    .replace(/\\operatorname\{len\}/g, "len")
    .replace(/\\len\b/g, "len")
    .replace(/\\emptyset/g, "∅")
    .replace(/\\Lambda/g, "Λ")
    .replace(/\\infty/g, "∞")
    .replace(/\\omega/g, "ω")
    .replace(/\\pi\b/g, "π")
    .replace(/\\sqrt\{([^}]+)\}/g, "√$1")
    .replace(/\\tfrac\{([^}]+)\}\{([^}]+)\}/g, "$1/$2")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1/$2")
    .replace(/\\subsetneq/g, "⊊")
    .replace(/\\subseteq/g, "⊆")
    .replace(/\\nsubseteq/g, "⊈")
    .replace(/\\subset/g, "⊂")
    .replace(/\\notin/g, "∉")
    .replace(/\\in\b/g, "∈")
    .replace(/\\bigcup/g, "⋃")
    .replace(/\\bigcap/g, "⋂")
    .replace(/\\cup/g, "∪")
    .replace(/\\cap/g, "∩")
    .replace(/\\setminus/g, "\\")
    .replace(/\\neq/g, "≠")
    .replace(/\\leq|\\le\b/g, "≤")
    .replace(/\\geq|\\ge\b/g, "≥")
    .replace(/\\iff|\\liff/g, "↔")
    .replace(/\\implies|\\Rightarrow/g, "⇒")
    .replace(/\\to|\\lif/g, "→")
    .replace(/\\land|\\wedge/g, "∧")
    .replace(/\\lor|\\vee/g, "∨")
    .replace(/\\forall/g, "∀")
    .replace(/\\exists/g, "∃")
    .replace(/\\Pow\{([^}]+)\}/g, "℘($1)")
    .replace(/\\wp/g, "℘")
    .replace(/\\phi/g, "φ")
    .replace(/\\mid/g, "|")
    .replace(/\\dots|\\ldots/g, "…")
    .replace(/\\\{/g, "{")
    .replace(/\\\}/g, "}")
    .replace(/\\,|\\;|\\quad|\\qquad/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const INLINE_MATH_PATTERN =
  /(\$[^$]+\$|`[^`]+`|[⋃⋂]_\{[^}]+\}\s*[A-Za-z](?:_[A-Za-z0-9]+)?|[⋃⋂][A-Z]\b|len\([^)]+\)(?:\s*=\s*\d+)?|\|℘\([^)]+\)\|\s*=\s*2[ⁿn\d]*|℘\(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\)|℘\([^)]+\)|\([∀∃][^)]+\)(?:[^\s.,;!?()]+)?|[∀∃][a-z]\([^)]+\)|[ℕℤℚℝ𝔹](?:\+|⁺|\*|\^ω)?(?:\s*[⊊⊆⊂=≠\\]\s*[ℕℤℚℝ𝔹](?:\+|⁺|\*|\^ω)?)+|\(-∞,\s*∞\)|[A-Za-zℕℤℚℝ𝔹]\^ω|[A-Za-z𝔹]\*|[A-Za-z]_[A-Za-z0-9]+|[A-Z]\s*=\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}(?:\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})*|\{[^{}]+\}\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*[A-Za-z∅ℕℤℚℝ𝔹]|\b[A-Za-z0-9/√πΛ-]+\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*[A-Za-z0-9∅ℕℤℚℝ𝔹Λ]+(?:\s*[=≠∈∉⊆⊊⊈∪∩\\]\s*[A-Za-z0-9∅ℕℤℚℝ𝔹Λ]+)*|\b\d+\s*=\s*\d+(?:\s*[+×]\s*\d+)+\b|\b\d+\s*[≤<]\s*[a-z]\s*[≤<]\s*\d+\b|φ\([^)]+\)|2[ⁿ⁰¹²³⁴]|√\d+|[ℕℤℚℝ𝔹][⁺*]?|[∅∈∉⊆⊊⊈∪∩⋃⋂↔→⇒⇔∧∨∀∃Λπ∞])/gu;

function renderFormattedSubSup(tok: string, keyPrefix: string): React.ReactNode {
  // Handle ⋃_{i ∈ I} or ⋂_{i ∈ I}
  const bigIdx = tok.match(/^([⋃⋂])_\{([^}]+)\}$/);
  if (bigIdx) {
    return (
      <span key={keyPrefix} className="inline-flex items-baseline">
        <span className="font-bold text-rose-700 dark:text-rose-400">{bigIdx[1]}</span>
        <sub className="text-[0.72em] text-cyan-800 dark:text-teal-300 ml-0.5">{bigIdx[2]}</sub>
      </span>
    );
  }
  // Handle A_i, A_1, B_2
  const subMatch = tok.match(/^([A-Za-z])_([A-Za-z0-9]+)$/);
  if (subMatch) {
    return (
      <span key={keyPrefix}>
        <span className="italic font-semibold text-cyan-800 dark:text-teal-300">{subMatch[1]}</span>
        <sub className="text-[0.72em] text-emerald-700 dark:text-emerald-300">{subMatch[2]}</sub>
      </span>
    );
  }
  // Handle A^ω, 𝔹^ω
  const supMatch = tok.match(/^([A-Za-zℕℤℚℝ𝔹])\^([ωn+\d]+)$/u);
  if (supMatch) {
    return (
      <span key={keyPrefix}>
        <span className="font-semibold text-violet-700 dark:text-purple-300">{supMatch[1]}</span>
        <sup className="text-[0.75em] text-amber-700 dark:text-amber-300">{supMatch[2]}</sup>
      </span>
    );
  }
  // Handle 𝔹*, A*
  const starMatch = tok.match(/^([A-Za-z𝔹])\*$/u);
  if (starMatch) {
    return (
      <span key={keyPrefix}>
        <span className="font-semibold text-violet-700 dark:text-purple-300">{starMatch[1]}</span>
        <sup className="text-[0.8em] text-amber-700 dark:text-amber-300">*</sup>
      </span>
    );
  }
  return null;
}

function highlightMathTokens(rawExpr: string): React.ReactNode[] {
  const expr = normalizeInlineLatex(rawExpr);
  const tokens = expr.split(
    /([⋃⋂]_\{[^}]+\}|[A-Za-z]_[A-Za-z0-9]+|[A-Za-zℕℤℚℝ𝔹]\^[ωn+\d]+|[A-Za-z𝔹]\*|\blen\b|\{|\}|\(|\)|\||[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×≤≥<]|[∀∃℘φ∅Λℕℤℚℝ𝔹π∞]|√\d+|\b\d+[ⁿ⁰¹²³⁴]?\b|\b[A-Za-z]\b)/gu
  );
  return tokens.map((tok, i) => {
    if (!tok) return null;

    const special = renderFormattedSubSup(tok, `sp-${i}`);
    if (special) return special;

    if (tok === "len") {
      return (
        <span key={i} className="font-semibold text-emerald-700 dark:text-emerald-300">
          {tok}
        </span>
      );
    }
    if (/^[\{\}\(\)\|]$/.test(tok)) {
      return (
        <span key={i} className="font-semibold text-amber-700 dark:text-amber-300">
          {tok}
        </span>
      );
    }
    if (/^[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×≤≥<]$/.test(tok)) {
      return (
        <span key={i} className="font-semibold text-rose-700 dark:text-rose-400">
          {tok}
        </span>
      );
    }
    if (/^[∀∃℘φ∅Λℕℤℚℝ𝔹π∞]$/u.test(tok)) {
      return (
        <span key={i} className="font-semibold text-violet-700 dark:text-purple-300">
          {tok}
        </span>
      );
    }
    if (/^(?:√\d+|\d+[ⁿ⁰¹²³⁴]?)$/.test(tok)) {
      return (
        <span key={i} className="font-semibold text-emerald-700 dark:text-emerald-300">
          {tok}
        </span>
      );
    }
    if (/^[A-Za-z]$/.test(tok)) {
      return (
        <span key={i} className="italic font-semibold text-cyan-800 dark:text-teal-300">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

export function RichMathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(INLINE_MATH_PATTERN);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={idx}
                className="font-mono-code text-[0.9em] rounded-md px-1.5 py-0.5 text-cyan-800 dark:text-teal-300"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--bg-elevated) 85%, transparent)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                {part.slice(1, -1)}
              </code>
            );
          }

          return (
            <code
              key={idx}
              className="font-mono-code text-[0.91em] rounded-md px-1.5 py-0.5 whitespace-nowrap"
              style={{
                backgroundColor: "color-mix(in srgb, var(--bg-elevated) 84%, transparent)",
                border: "1px solid var(--border-hairline)",
              }}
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
