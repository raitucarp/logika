import { head, includes, isEmpty, last, map, minBy, range, slice, findIndex, findLastIndex, filter } from "lodash-es";
import { visibleTokensOf, type FormulaToken } from "./formula-tokens";
import { widthOfTokens } from "./formula-width";

/**
 * Past this width (in letters) a formula is drawn on two lines rather than shrunk until it is hard to read: on an
 * entry's page, and on a small card, where the space beside the picture is narrow.
 */
export const LONGEST_ONE_LINE_WIDTH = { specimen: 18, card: 9 } as const;
export type FormulaLook = keyof typeof LONGEST_ONE_LINE_WIDTH;
/**
 * A formula may only be broken after one of these, outside every bracket: after a list's comma, or after the main
 * relation, so each line still reads as a whole ("δ : Q × Σ ⇀" over "Q × Σ × {L, R, N}").
 */
const BREAK_AFTER: readonly string[] = [
  ",",
  "\\colon",
  "=",
  "\\equiv",
  "\\cong",
  "\\rightharpoonup",
  "\\to",
  "\\rightarrow",
  "\\Rightarrow",
  "\\le",
  "\\sim",
];
/**
 * Only when nothing outside the brackets can break, as in "∃x (φ(x) ∧ ∀y (…))": after "and" or "or" just inside the
 * outermost round bracket, as printed mathematics does. Braces and fractions are never broken.
 */
const SECOND_CHOICE_BREAK_AFTER: readonly string[] = ["\\land", "\\lor"];
const ROUND_BRACKET = "(";
/** Spacing at the start of a new line would only push it right. */
const LEADING_SPACES: readonly string[] = ["\\,", "\\;", "\\:", "\\quad", "\\qquad"];

/** A formula as it is drawn: its lines, and the width of the widest. */
export interface FormulaFit {
  readonly lines: readonly string[];
  readonly width: number;
}

const isBreakable = (tokens: readonly FormulaToken[]) => (position: number) => {
  const { text, depth } = tokens[position];
  return depth === 0 && includes(BREAK_AFTER, text) && position < tokens.length - 1;
};

const isSecondChoiceBreakable = (tokens: readonly FormulaToken[]) => (position: number) => {
  const { text, depth } = tokens[position];
  const isOutsideBracket = (token: FormulaToken, before: number) => before < position && token.depth === 0;
  const opener = tokens[findLastIndex(tokens, isOutsideBracket)];
  const isJustInsideRoundBracket = depth === 1 && opener?.text === ROUND_BRACKET;
  return isJustInsideRoundBracket && includes(SECOND_CHOICE_BREAK_AFTER, text) && position < tokens.length - 1;
};

/** Where the formula may break: outside every bracket if it can, otherwise just inside its round bracket. */
const breakPositionsOf = (tokens: readonly FormulaToken[]) => {
  const firstChoices = filter(range(tokens.length), isBreakable(tokens));
  return isEmpty(firstChoices) ? filter(range(tokens.length), isSecondChoiceBreakable(tokens)) : firstChoices;
};

const isShownAtLineStart = ({ text }: FormulaToken) => !includes(LEADING_SPACES, text);

const lineAfter = (tokens: readonly FormulaToken[], position: number) => {
  const rest = slice(tokens, position + 1);
  const firstShown = findIndex(rest, isShownAtLineStart);
  return firstShown === -1 ? [] : slice(rest, firstShown);
};

/** A line narrower than this ("0" after "zero(x) =") is not worth a line of its own. */
const NARROWEST_LINE_WIDTH = 3;

/** The two lines a break after `position` gives, and how wide the wider one is. */
const splitAt = (tokens: readonly FormulaToken[]) => (position: number) => {
  const firstLine = slice(tokens, 0, position + 1);
  const secondLine = lineAfter(tokens, position);
  const lineWidths = [widthOfTokens(firstLine), widthOfTokens(secondLine)];
  const width = Math.max(...lineWidths);
  const isBalanced = Math.min(...lineWidths) >= NARROWEST_LINE_WIDTH;
  return { firstLine, secondLine, width, isBalanced };
};

/** A line's own source text, spaces inside it kept as written. */
const sourceBetween = (tex: string, lineTokens: readonly FormulaToken[]) =>
  tex.slice(head(lineTokens)?.start ?? 0, last(lineTokens)?.end ?? 0);

interface SplitChoice {
  readonly width: number;
  readonly isBalanced: boolean;
}

const readWidth = ({ width }: SplitChoice) => width;
const readIsBalanced = ({ isBalanced }: SplitChoice) => isBalanced;

/**
 * The formula on one line, or on two when it is too wide and has a place to break: the break that leaves the
 * narrowest wider line wins.
 */
export function formulaFitOf(tex: string, look: FormulaLook): FormulaFit {
  const tokens = visibleTokensOf(tex);
  const oneLineWidth = widthOfTokens(tokens);
  const oneLine: FormulaFit = { lines: [tex], width: oneLineWidth };
  if (oneLineWidth <= LONGEST_ONE_LINE_WIDTH[look]) return oneLine;
  const breakPositions = breakPositionsOf(tokens);
  const bestSplit = minBy(filter(map(breakPositions, splitAt(tokens)), readIsBalanced), readWidth);
  if (!bestSplit || bestSplit.width >= oneLineWidth) return oneLine;
  const sourceOf = (lineTokens: readonly FormulaToken[]) => sourceBetween(tex, lineTokens);
  const lines = map([bestSplit.firstLine, bestSplit.secondLine], sourceOf);
  return { lines, width: bestSplit.width };
}
