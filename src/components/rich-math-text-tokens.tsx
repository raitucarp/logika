import React from "react";
import { richMath } from "./RichMathText.styles";
import type { TokenTest, DrawScriptedForm, ScriptedForm, TokenTone } from "./rich-math-text-types";
import { find, map } from "lodash-es";

const otherToken = richMath.token;

/** Looks of a token drawn in two parts: its base and the part raised or lowered beside it. */
const SCRIPT_LOOKS = {
  indexedOperator: "inline-flex items-baseline",
  operator: otherToken({ tone: "operator", weight: "bold" }),
  operatorIndex: otherToken({ tone: "index", weight: "normal", script: "sub", className: "ml-0.5" }),
  variable: otherToken({ tone: "variable" }),
  symbol: otherToken({ tone: "symbol" }),
  subscript: otherToken({ tone: "number", weight: "normal", script: "sub" }),
  superscript: otherToken({ tone: "bracket", weight: "normal", script: "sup" }),
  star: otherToken({ tone: "bracket", weight: "normal", script: "star" }),
} as const;

const BIG_OPERATOR_INDEX = /^([⋃⋂])_\{([^}]+)\}$/;

const SUBSCRIPTED = /^(Id|\d+|[A-Za-z\])≡≢φψχθστΓΔΠΘΞπ𝔳]\u0304?)_([A-Za-z0-9]+|[ℕℤℚℝ∼∽≎])$/u;

const SUPERSCRIPTED = /^([A-Za-zℕℤℚℝ𝔹]|\d+)\^([ωnkm+\d-]+)$/u;

const STARRED = /^([A-Za-z𝔹])\*$/u;

const NUMBER_TOKEN = /^(?:√\d+|\d+[ⁿ⁰¹²³⁴]?)$/;

const BRACKET_TOKEN = /^[\{\}\(\)\|⟨⟩‖⌈⌉]$/;

const OPERATOR_TOKEN = /^[=≠∈∉⊆⊊⊈⊂∪∩⋃⋂\\↔→⇒⇔∧∨+×·≤≥<¬∤≼⊑⋢≮↾∘≈≉≺⋠⪯↦∼≁∽≎≡≢⊨⊭⊢⊬∗⊃⊇♢&]$/;

const SYMBOL_TOKEN = /^(?:[∀∃℘∅Λℕℤℚℝ𝔹𝕋𝔽⊥⊤π∞⊗]|[φψχθστΓΔΠΘΞ]'*)$/u;

const VARIABLE_TOKEN = /^(?:[A-Za-z𝔳]\u0304?'*|[αβγλεδηℓ])$/u;

const LENGTH_FUNCTION = "len";

/** Token kinds in the order they are tried; anything else is plain text. */
const TOKEN_TONE_RULES: ReadonlyArray<readonly [(token: string) => boolean, TokenTone]> = [
  [(token) => token === LENGTH_FUNCTION || NUMBER_TOKEN.test(token), "number"],
  [(token) => BRACKET_TOKEN.test(token), "bracket"],
  [(token) => OPERATOR_TOKEN.test(token), "operator"],
  [(token) => SYMBOL_TOKEN.test(token), "symbol"],
  [(token) => VARIABLE_TOKEN.test(token), "variable"],
];

const toneOf = (token: string) => {
  const isOfToneToken = ([isOfTone]: readonly [TokenTest, TokenTone]) => isOfTone(token);
  return find(TOKEN_TONE_RULES, isOfToneToken)?.[1];
};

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

const hasFormMatch = ([formMatch]: readonly [RegExpMatchArray | null, DrawScriptedForm]) => formMatch !== null;

function renderScriptedToken(token: string, key: string): React.ReactNode {
  const matchScriptedForm = ([formPattern, drawForm]: ScriptedForm) => [token.match(formPattern), drawForm] as const;
  const scriptedForm = find(map(SCRIPTED_FORMS, matchScriptedForm), hasFormMatch);
  if (!scriptedForm) return null;
  const [formMatch, drawForm] = scriptedForm;
  return formMatch ? drawForm(key, formMatch) : null;
}

type ToneSpanProps = React.PropsWithChildren<{ readonly className: string }>;

const ToneSpan = ({ className, children }: ToneSpanProps) => <span className={className}>{children}</span>;

export const highlightToken = (token: string, tokenIndex: number): React.ReactNode => {
  if (!token) return null;
  const scriptedToken = renderScriptedToken(token, `sp-${tokenIndex}`);
  if (scriptedToken) return scriptedToken;
  const tone = toneOf(token);
  const toneClassName = tone ? otherToken({ tone }) : otherToken({ tone: "plain", weight: "normal" });
  return (
    <ToneSpan key={tokenIndex} className={toneClassName}>
      {token}
    </ToneSpan>
  );
};
