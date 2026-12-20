import { every, repeat, uniq } from "lodash-es";

export const EMPTY_WORD = "Λ";

export const wordLetters = (word: string) => (word === EMPTY_WORD ? [] : [...word]);

/** Letters an infinite sequence uses: "01" → [0, 1]; "?01" (random) → [0, 1]. */
export const streamLetters = (pattern: string) => uniq([...pattern.replace(/^\?/, "")]);

/** Display of an infinite sequence: its first beads and an ellipsis that never closes. */
export const streamPreview = (pattern: string, beads: string[]) =>
  `${pattern.startsWith("?") ? beads.slice(0, 6).join("") : repeat(pattern, 6).slice(0, 6)}…`;

export const fitsAlphabet = (letters: string[], alphabet: string) => {
  const isInAlphabet = (letter: string) => alphabet.includes(letter);
  return every(letters, isInAlphabet);
};
