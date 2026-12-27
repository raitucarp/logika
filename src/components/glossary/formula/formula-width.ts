import { includes, findIndex, slice } from "lodash-es";
import { FONT_SHARES, FRACTIONS, OPERATORS, SCRIPT_MARKS, SPACES } from "./formula-symbols";
import { visibleTokensOf, type FormulaToken } from "./formula-tokens";

/**
 * How wide a formula is drawn, in roughly the width of one letter. Only an estimate, made when the site is built:
 * operators count double for the space KaTeX puts around them, scripts count smaller, and a fraction is as wide as its
 * wider half.
 */
const SCRIPT_SHARE = 0.6;
const COMMA_WIDTH = 0.6;
const COLON_WIDTH = 1.2;

/** The tokens of the group that starts at `index` (a braced group, or one token), and where the group ends. */
const groupAt = (tokens: readonly FormulaToken[], index: number): [readonly FormulaToken[], number] => {
  const first = tokens[index];
  if (!first || first.text !== "{") return [first ? [first] : [], index + 1];
  const isClosing = (token: FormulaToken, position: number) =>
    position > index && token.text === "}" && token.depth === first.depth;
  const closingIndex = findIndex(tokens, isClosing);
  const end = closingIndex === -1 ? tokens.length : closingIndex;
  return [slice(tokens, index + 1, end), end + 1];
};

const tokenWidth = ({ text }: FormulaToken) => {
  if (includes(OPERATORS, text)) return 2;
  if (text in SPACES) return SPACES[text];
  if (text === ",") return COMMA_WIDTH;
  if (text === "\\colon" || text === ":") return COLON_WIDTH;
  if (text === "{" || text === "}") return 0;
  return 1;
};

/** The width of a run of tokens, reading scripts and fractions as groups. */
export const widthOfTokens = (tokens: readonly FormulaToken[]): number => {
  const widthFrom = (index: number): number => {
    if (index >= tokens.length) return 0;
    const { text } = tokens[index];
    if (includes(FRACTIONS, text)) {
      const [numerator, afterNumerator] = groupAt(tokens, index + 1);
      const [denominator, afterDenominator] = groupAt(tokens, afterNumerator);
      return Math.max(widthOfTokens(numerator), widthOfTokens(denominator)) + widthFrom(afterDenominator);
    }
    if (text in FONT_SHARES) {
      const [letters, afterLetters] = groupAt(tokens, index + 1);
      return widthOfTokens(letters) * FONT_SHARES[text] + widthFrom(afterLetters);
    }
    if (includes(SCRIPT_MARKS, text)) {
      const [script, afterScript] = groupAt(tokens, index + 1);
      return widthOfTokens(script) * SCRIPT_SHARE + widthFrom(afterScript);
    }
    return tokenWidth(tokens[index]) + widthFrom(index + 1);
  };
  return widthFrom(0);
};

/** The drawn width of a formula, in letters. */
export const formulaWidthOf = (tex: string) => widthOfTokens(visibleTokensOf(tex));
