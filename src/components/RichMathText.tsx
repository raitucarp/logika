"use client";

import React from "react";
import {
  INLINE_MATH_PATTERN,
  TOKEN_SPLIT_PATTERN,
  normalizeInlineLatex,
} from "./math/latex-normalizer";
import { richMath } from "./RichMathText.styles";

const t = richMath.token;

type TokenTone = "number" | "bracket" | "operator" | "symbol" | "variable";

/** Looks of a token drawn in two parts: its base and the part raised or lowered beside it. */
const SCRIPT_LOOKS = {
  indexedOperator: "inline-flex items-baseline",
  operator: t({ tone: "operator", weight: "bold" }),
  operatorIndex: t({ tone: "index", weight: "normal", script: "sub", className: "ml-0.5" }),
  variable: t({ tone: "variable" }),
  symbol: t({ tone: "symbol" }),
  subscript: t({ tone: "number", weight: "normal", script: "sub" }),
  superscript: t({ tone: "bracket", weight: "normal", script: "sup" }),
  star: t({ tone: "bracket", weight: "normal", script: "star" }),
} as const;

const BIG_OPERATOR_INDEX = /^([⋃⋂])_\{([^}]+)\}$/;
const SUBSCRIPTED = /^(Id|\d+|[A-Za-z\])≡≢])_([A-Za-z0-9]+|[ℕℤℚℝ∼∽≎])$/u;
const SUPERSCRIPTED = /^([A-Za-zℕℤℚℝ𝔹]|\d+)\^([ωnkm+\d-]+)$/u;
const STARRED = /^([A-Za-z𝔹])\*$/u;
const NUMBER_TOKEN = /^(?:√\d+|\d+[ⁿ⁰¹²³⁴]?)$/;
const BRACKET_TOKEN = /^[\{\}\(\)\|⟨⟩‖⌈⌉]$/;
const OPERATOR_TOKEN = /^[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×·≤≥<¬∤≼⊑⋢≮↾∘≈≉≺⋠⪯↦∼≁∽≎]$/;
const SYMBOL_TOKEN = /^[∀∃℘φ∅Λℕℤℚℝ𝔹π∞]$/u;
const VARIABLE_TOKEN = /^(?:[A-Za-z]\u0304?|[αβγλεδℓ])$/u;
const LENGTH_FUNCTION = "len";
/** Math up to this length without double spaces stays on one line. */
const MAX_COMPACT_LENGTH = 14;
const DOUBLE_SPACE = /\s{2,}/;
const BACKTICK = "`";

/** Token kinds in the order they are tried; anything else is plain text. */
const TOKEN_TONE_RULES: ReadonlyArray<readonly [(token: string) => boolean, TokenTone]> = [
  [(token) => token === LENGTH_FUNCTION || NUMBER_TOKEN.test(token), "number"],
  [(token) => BRACKET_TOKEN.test(token), "bracket"],
  [(token) => OPERATOR_TOKEN.test(token), "operator"],
  [(token) => SYMBOL_TOKEN.test(token), "symbol"],
  [(token) => VARIABLE_TOKEN.test(token), "variable"],
];

const toneOf = (token: string) => TOKEN_TONE_RULES.find(([isOfTone]) => isOfTone(token))?.[1];

const bigOperatorWithIndex = (key: string, [, operator, index]: RegExpMatchArray) => (
  <span key={key} className={SCRIPT_LOOKS.indexedOperator}>
    <span className={SCRIPT_LOOKS.operator}>{operator}</span>
    <sub className={SCRIPT_LOOKS.operatorIndex}>{index}</sub>
  </span>
);

const subscripted = (key: string, [, base, subscript]: RegExpMatchArray) => (
  <span key={key}>
    <span className={SCRIPT_LOOKS.variable}>{base}</span>
    <sub className={SCRIPT_LOOKS.subscript}>{subscript}</sub>
  </span>
);

const superscripted = (key: string, [, base, superscript]: RegExpMatchArray) => (
  <span key={key}>
    <span className={SCRIPT_LOOKS.symbol}>{base}</span>
    <sup className={SCRIPT_LOOKS.superscript}>{superscript}</sup>
  </span>
);

const starred = (key: string, [, base]: RegExpMatchArray) => (
  <span key={key}>
    <span className={SCRIPT_LOOKS.symbol}>{base}</span>
    <sup className={SCRIPT_LOOKS.star}>*</sup>
  </span>
);

/** Tokens drawn with a raised or lowered part, in the order they are tried. */
const SCRIPTED_FORMS = [
  [BIG_OPERATOR_INDEX, bigOperatorWithIndex],
  [SUBSCRIPTED, subscripted],
  [SUPERSCRIPTED, superscripted],
  [STARRED, starred],
] as const;

function renderSubSup(token: string, key: string): React.ReactNode {
  const scriptedForm = SCRIPTED_FORMS.map(([formPattern, drawForm]) => [token.match(formPattern), drawForm] as const).find(
    ([formMatch]) => formMatch !== null
  );
  if (!scriptedForm) return null;
  const [formMatch, drawForm] = scriptedForm;
  return formMatch ? drawForm(key, formMatch) : null;
}

const highlightToken = (token: string, tokenIndex: number): React.ReactNode => {
  if (!token) return null;
  const scriptedToken = renderSubSup(token, `sp-${tokenIndex}`);
  if (scriptedToken) return scriptedToken;
  const tone = toneOf(token);
  const toneClassName = tone ? t({ tone }) : t({ tone: "plain", weight: "normal" });
  return (
    <span key={tokenIndex} className={toneClassName}>
      {token}
    </span>
  );
};

function highlightMathTokens(rawExpression: string): React.ReactNode[] {
  const tokens = normalizeInlineLatex(rawExpression).split(TOKEN_SPLIT_PATTERN);
  return tokens.map(highlightToken);
}

/** One piece of the text: prose at even positions, math or a code literal at odd ones. */
const renderPart = (part: string, partIndex: number): React.ReactNode => {
  if (!part) return null;
  const isMath = partIndex % 2 === 1;
  if (!isMath) return <React.Fragment key={partIndex}>{part}</React.Fragment>;
  const isCodeLiteral = part.startsWith(BACKTICK) && part.endsWith(BACKTICK);
  if (isCodeLiteral) {
    const literalClassName = richMath.code({ kind: "literal" });
    return (
      <code key={partIndex} className={literalClassName}>
        {part.slice(1, -1)}
      </code>
    );
  }
  const isCompact = part.length <= MAX_COMPACT_LENGTH && !DOUBLE_SPACE.test(part);
  const mathClassName = richMath.code({ wrap: isCompact ? "nowrap" : "anywhere" });
  return (
    <code key={partIndex} className={mathClassName}>
      {highlightMathTokens(part)}
    </code>
  );
};

interface RichMathTextProps {
  readonly text: string;
  readonly className?: string;
}

export function RichMathText({ text, className = "" }: RichMathTextProps) {
  const renderedParts = text.split(INLINE_MATH_PATTERN).map(renderPart);
  return <span className={className}>{renderedParts}</span>;
}
