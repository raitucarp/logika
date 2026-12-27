import { filter, includes, reduce, trim } from "lodash-es";

/** One piece of a TeX formula, where it sits in the source, and how deep in brackets it is. */
export interface FormulaToken {
  readonly text: string;
  readonly start: number;
  readonly end: number;
  /** How many brackets, braces or angle brackets are open just before this token. */
  readonly depth: number;
}

/** A command with its letters, an escaped character such as `\{` or `\,`, or one plain character. */
const TOKEN = /\\[a-zA-Z]+|\\[^a-zA-Z]|[\s\S]/g;
const OPENERS: readonly string[] = ["{", "(", "[", "\\{", "\\langle", "\\left"];
const CLOSERS: readonly string[] = ["}", ")", "]", "\\}", "\\rangle", "\\right"];

interface Scanned {
  readonly tokens: readonly FormulaToken[];
  readonly depth: number;
}

const scanToken = ({ tokens, depth }: Scanned, match: RegExpExecArray): Scanned => {
  const [text] = match;
  const start = match.index;
  const end = start + text.length;
  const closedDepth = includes(CLOSERS, text) ? depth - 1 : depth;
  const tokenDepth = Math.max(closedDepth, 0);
  const nextDepth = includes(OPENERS, text) ? tokenDepth + 1 : tokenDepth;
  return { tokens: [...tokens, { text, start, end, depth: tokenDepth }], depth: nextDepth };
};

const NOTHING_SCANNED: Scanned = { tokens: [], depth: 0 };

/** The formula as tokens, spaces kept, each with the bracket depth it sits at. */
export const tokensOf = (tex: string): readonly FormulaToken[] =>
  reduce([...tex.matchAll(TOKEN)], scanToken, NOTHING_SCANNED).tokens;

const isNotSpace = ({ text }: FormulaToken) => trim(text) !== "";

/** The tokens without plain spaces, which TeX ignores in a formula. */
export const visibleTokensOf = (tex: string) => filter(tokensOf(tex), isNotSpace);
