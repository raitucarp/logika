import type { Labels, Mode } from "./types";

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

const SUB = "₀₁₂₃₄₅₆₇₈₉";

const toSubscriptDigit = (digit: string) => SUB[Number(digit)] ?? digit;

/** Subscript digits: 12 → "₁₂". */
export const sub = (number: number) => String(number).replace(/\d/g, toSubscriptDigit);

/** Card number k: "s₄", "Z₄", "f₄". */
export const cardName = ({ modes }: Labels, mode: Mode, cardNumber: number) =>
  fill(modes[mode].card, { i: sub(cardNumber) });

export const counterName = ({ modes }: Labels, mode: Mode) => modes[mode].counter;

export const positionText = ({ modes }: Labels, mode: Mode, position: number) => fill(modes[mode].pos, { p: position });

/** A value in a sentence: "pukul (1)", "memuat 3", "4 pukulan". */
export function valueWord(labels: Labels, mode: Mode, cellValue: number, position: number) {
  const modeWords = labels.modes[mode];
  return mode === "fungsi"
    ? fill(modeWords.wordNum, { v: cellValue })
    : fill(cellValue === 1 ? modeWords.word1 : modeWords.word0, { p: position });
}

/** The text on a bar: "1"/"0", the position itself or nothing (sets), the number (functions). */
export function cellText(labels: Labels, mode: Mode, cellValue: number, position: number) {
  const modeWords = labels.modes[mode];
  return mode === "fungsi"
    ? String(cellValue)
    : fill(cellValue === 1 ? modeWords.cell1 : modeWords.cell0, { p: position });
}
