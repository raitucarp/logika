import { flatMap, isEmpty, join, map, reduce, tail, times } from "lodash-es";

/** KaTeX for a finite set; the empty list renders as the empty set. */
export const setTex = (items: string[]) => (isEmpty(items) ? "\\emptyset" : `\\{${join(items, ", ")}\\}`);

/** KaTeX for the ordered pair ⟨a, b⟩. */
export const pairTex = (first: string, second: string) => `\\langle ${first}, ${second} \\rangle`;

/** Wiener–Kuratowski set {{a}, {a, b}}; collapses to {{a}} when a = b. */
export const kuratowskiTex = (first: string, second: string) =>
  first === second ? `\\{\\{${first}\\}\\}` : `\\{\\{${first}\\}, \\{${first}, ${second}\\}\\}`;

/** Every ordered pair ⟨x, y⟩ with x ∈ A and y ∈ B, row by row (one row per x). */
export const productRows = (firstSet: string[], secondSet: string[]) => {
  const createProductRow = (x: string) => {
    const pairWithFirst = (y: string) => [x, y] as const;
    return map(secondSet, pairWithFirst);
  };
  return map(firstSet, createProductRow);
};

/** All words of exactly length k over the alphabet (A^k as sequences), in dictionary order. */
export const wordsOfLength = (alphabet: string[], wordLength: number): string[][] => {
  const lengthenWords = (shorterWords: string[][]) => {
    const extendWord = (word: string[]) => {
      const appendLetter = (letter: string) => [...word, letter];
      return map(alphabet, appendLetter);
    };
    return flatMap(shorterWords, extendWord);
  };
  return reduce<number, string[][]>(times(wordLength), lengthenWords, [[]]);
};

/** Flat tuple ⟨x₁, …, xₖ⟩ (a single element is shown as itself). */
export const flatTupleTex = (word: string[]) =>
  word.length === 1 ? word[0] : `\\langle ${join(word, ", ")} \\rangle`;

const nestPairTex = (accumulator: string, letter: string) => pairTex(accumulator, letter);

/** Nested reading ⟨⟨x, y⟩, z⟩: every tuple is an ordered pair whose first entry is a shorter tuple. */
export const nestedTupleTex = (word: string[]) =>
  isEmpty(word) ? "\\emptyset" : reduce(tail(word), nestPairTex, word[0]);

/** Keep only the members of `universe` that are switched on, in universe order. */
export const pickInOrder = (universe: string[], chosen: string[]) => {
  const isInChosen = (x: string) => chosen.includes(x);
  return universe.filter(isInChosen);
};

/** Toggle a member in or out of a selection. */
export const toggleMember = (list: string[], item: string) => {
  const isNotItem = (x: string) => x !== item;
  return list.includes(item) ? list.filter(isNotItem) : [...list, item];
};
