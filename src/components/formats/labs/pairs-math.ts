import { flatMap, isEmpty, join, map, reduce, tail, times } from "lodash-es";

/** KaTeX for a finite set; the empty list renders as the empty set. */
export const setTex = (items: string[]) => (isEmpty(items) ? "\\emptyset" : `\\{${join(items, ", ")}\\}`);

/** KaTeX for the ordered pair ⟨a, b⟩. */
export const pairTex = (a: string, b: string) => `\\langle ${a}, ${b} \\rangle`;

/** Wiener–Kuratowski set {{a}, {a, b}}; collapses to {{a}} when a = b. */
export const kuratowskiTex = (a: string, b: string) =>
  a === b ? `\\{\\{${a}\\}\\}` : `\\{\\{${a}\\}, \\{${a}, ${b}\\}\\}`;

/** Every ordered pair ⟨x, y⟩ with x ∈ A and y ∈ B, row by row (one row per x). */
export const productRows = (setA: string[], setB: string[]) =>
  map(setA, (x) => map(setB, (y) => [x, y] as const));

/** All words of exactly length k over the alphabet (A^k as sequences), in dictionary order. */
export const wordsOfLength = (alphabet: string[], k: number): string[][] =>
  reduce<number, string[][]>(
    times(k),
    (shorterWords) => flatMap(shorterWords, (word) => map(alphabet, (letter) => [...word, letter])),
    [[]]
  );

/** Flat tuple ⟨x₁, …, xₖ⟩ (a single element is shown as itself). */
export const flatTupleTex = (word: string[]) =>
  word.length === 1 ? word[0] : `\\langle ${join(word, ", ")} \\rangle`;

/** Nested reading ⟨⟨x, y⟩, z⟩: every tuple is an ordered pair whose first entry is a shorter tuple. */
export const nestedTupleTex = (word: string[]) =>
  isEmpty(word) ? "\\emptyset" : reduce(tail(word), (acc, c) => pairTex(acc, c), word[0]);

/** Keep only the members of `universe` that are switched on, in universe order. */
export const pickInOrder = (universe: string[], chosen: string[]) =>
  universe.filter((x) => chosen.includes(x));

/** Toggle a member in or out of a selection. */
export const toggleMember = (list: string[], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
