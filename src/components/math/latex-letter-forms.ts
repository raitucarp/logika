import { every, join, map, reduce, replace, split, words } from "lodash-es";
import type { LatexRewrite } from "./latex-rewrite-types";

const FRAKTUR_SMALL_LETTERS_START = 0x1d51e;
const FRAKTUR_CAPITAL_LETTERS_START = 0x1d504;
const DOUBLE_STRUCK_CAPITAL_LETTERS_START = 0x1d538;
const LATIN_SMALL_LETTERS_START = 97;
const LATIN_CAPITAL_LETTERS_START = 65;
const DOUBLE_STRUCK_TRUTH_VALUES: Readonly<Record<string, string>> = { T: "𝕋", F: "𝔽" };
/** Capitals Unicode keeps in its older letterlike block instead of the mathematical one. */
const FRAKTUR_CAPITALS_ELSEWHERE: Readonly<Record<string, string>> = { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" };
const DOUBLE_STRUCK_CAPITALS_ELSEWHERE: Readonly<Record<string, string>> = {
  C: "ℂ",
  H: "ℍ",
  N: "ℕ",
  P: "ℙ",
  Q: "ℚ",
  R: "ℝ",
  Z: "ℤ",
};
/**
 * Unicode's lowered forms of the digits and of the letters that index a raised group, such as the n₁ in 1^{n₁},
 * and of the signs in an index under a numeral's line, such as the k-1 in the numeral of n_{k-1}.
 */
const LOWERED_CHARACTERS: Readonly<Record<string, string>> = {
  0: "₀",
  1: "₁",
  2: "₂",
  3: "₃",
  4: "₄",
  5: "₅",
  6: "₆",
  7: "₇",
  8: "₈",
  9: "₉",
  i: "ᵢ",
  j: "ⱼ",
  k: "ₖ",
  m: "ₘ",
  n: "ₙ",
  l: "ₗ",
  "+": "₊",
  "-": "₋",
};
const COMBINING_OVERLINE = "\u0305";

/** `\mathfrak{v}` is the valuation 𝔳; every small letter has its own fraktur form. */
export const frakturLetterOf = (_matched: string, letter: string) =>
  String.fromCodePoint(FRAKTUR_SMALL_LETTERS_START + letter.charCodeAt(0) - LATIN_SMALL_LETTERS_START);

const frakturCapitalOf = (letter: string) =>
  FRAKTUR_CAPITALS_ELSEWHERE[letter] ??
  String.fromCodePoint(FRAKTUR_CAPITAL_LETTERS_START + letter.charCodeAt(0) - LATIN_CAPITAL_LETTERS_START);

/** `\mathfrak{M}` is the structure 𝔐, and `\mathfrak{HF}` reads ℌ𝔉. */
export const frakturCapitalsOf = (_matched: string, letters: string) =>
  join(map(split(letters, ""), frakturCapitalOf), "");

/** `\mathbb{S}` is the sign 𝕊 of a signed formula; every capital has its own double-struck form. */
export const doubleStruckCapitalOf = (_matched: string, letter: string) =>
  DOUBLE_STRUCK_CAPITALS_ELSEWHERE[letter] ??
  String.fromCodePoint(DOUBLE_STRUCK_CAPITAL_LETTERS_START + letter.charCodeAt(0) - LATIN_CAPITAL_LETTERS_START);

const doubleStruckTruthValueOf = (letter: string) => DOUBLE_STRUCK_TRUTH_VALUES[letter];

/** `\mathbb{T}` and `\mathbb{F}` are truth values; a row of a truth table such as `\mathbb{TFT}` reads 𝕋𝔽𝕋. */
export const doubleStruckTruthValuesOf = (_matched: string, letters: string) =>
  join(map(split(letters, ""), doubleStruckTruthValueOf), "");

/** `1^{n_1}` is a block of n₁ strokes: the index stays with its letter inside the raised group, as `1^n₁`. */
export const raisedIndexedLetterOf = (_matched: string, letter: string, groupedIndex?: string, index?: string) =>
  `^${letter}${LOWERED_CHARACTERS[groupedIndex ?? index ?? ""]}`;

/** `\sigma_{i_1}` is the symbol numbered i₁: a lowered letter with its own index reads `σᵢ₁`, so no group nests. */
export const loweredIndexedLetterOf = (_matched: string, letter: string, groupedIndex?: string, index?: string) =>
  `${LOWERED_CHARACTERS[letter]}${LOWERED_CHARACTERS[groupedIndex ?? index ?? ""]}`;

/** One sign with the marks drawn on it, such as the arrow of n⃗: the line goes over the whole sign. */
const OVERLINED_SIGN = /\S\p{M}*/gu;

const overlinedSignOf = (sign: string) => `${sign}${COMBINING_OVERLINE}`;

const INNERMOST_RAISED_GROUP = /\^\{([^{}]+)\}/g;

/** `2^{2^{x}}` and `R^{\mathfrak{M}^{*}}` lose their groups from the inside out, however deep they nest. */
export const raisedGroupsLiftedOf = (text: string): string => {
  const lifted = replace(text, INNERMOST_RAISED_GROUP, "^$1");
  return lifted === text ? text : raisedGroupsLiftedOf(lifted);
};

/** `\overline{n+1}` is the numeral of n+1: one unbroken line over every sign it covers. */
export const overlinedTextOf = (_matched: string, text: string) =>
  join(map(words(text, OVERLINED_SIGN), overlinedSignOf), "");

const loweredCharacterOf = (character: string) => LOWERED_CHARACTERS[character];

/** `n_{k-1}` under a numeral's line reads nₖ₋₁; an index Unicode cannot lower stays as it was written. */
const loweredIndexOf = (matched: string, groupedIndex?: string, index?: string) => {
  const lowered = map([...(groupedIndex ?? index ?? "")], loweredCharacterOf);
  return every(lowered) ? join(lowered, "") : matched;
};

/** Commands that may sit under one numeral's line, drawn first so the line covers signs rather than LaTeX source. */
const OVERLINED_EXPRESSION_REWRITES: readonly LatexRewrite[] = [
  [/\\vec\s*\{([A-Za-z])\}|\\vec\s*([A-Za-z])/g, "$1$2\u20D7"],
  [/\\l?dots(?![A-Za-z])/g, "…"],
  [/\\(?:mathrm|text|operatorname)\{([^{}]*)\}/g, "$1"],
  [/\\ulcorner\s*/g, "⌜"],
  [/\s*\\urcorner/g, "⌝"],
  [/\\varphi(?![A-Za-z])/g, "φ"],
  [/_\{([^{}]+)\}|_([0-9A-Za-z])/g, loweredIndexOf],
];

const COMMAND_OR_GROUP = /[\\{]/;

const applyExpressionRewrite = (text: string, [pattern, replacement]: LatexRewrite): string =>
  replace(text, pattern, replacement);

/**
 * `\overline{f(n_0, \dots, n_{k-1})}` is the numeral of a value: the commands and indices under the line are drawn
 * first, then one line covers them all. Text without commands or groups is lined exactly as written.
 */
export const overlinedExpressionOf = (matched: string, text: string) => {
  const drawn = COMMAND_OR_GROUP.test(text)
    ? reduce(OVERLINED_EXPRESSION_REWRITES, applyExpressionRewrite, text)
    : text;
  return overlinedTextOf(matched, drawn);
};
