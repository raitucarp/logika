import { join, map, split } from "lodash-es";

const FRAKTUR_SMALL_LETTERS_START = 0x1d51e;
const LATIN_SMALL_LETTERS_START = 97;
const DOUBLE_STRUCK_TRUTH_VALUES: Readonly<Record<string, string>> = { T: "𝕋", F: "𝔽" };

/** `\mathfrak{v}` is the valuation 𝔳; every small letter has its own fraktur form. */
export const frakturLetterOf = (_matched: string, letter: string) =>
  String.fromCodePoint(FRAKTUR_SMALL_LETTERS_START + letter.charCodeAt(0) - LATIN_SMALL_LETTERS_START);

const doubleStruckTruthValueOf = (letter: string) => DOUBLE_STRUCK_TRUTH_VALUES[letter];

/** `\mathbb{T}` and `\mathbb{F}` are truth values; a row of a truth table such as `\mathbb{TFT}` reads 𝕋𝔽𝕋. */
export const doubleStruckTruthValuesOf = (_matched: string, letters: string) =>
  join(map(split(letters, ""), doubleStruckTruthValueOf), "");
