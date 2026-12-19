import { map } from "lodash-es";
import { match } from "ts-pattern";
import { rowSet, type Matrix } from "./rules";
import type { ClueCard, Labels } from "./types";

/** Turns houses, lists and clues into in-world Unicode text and sentences. */

/** Fills `{key}` placeholders; unknown keys (and set braces) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A house's tag ("B", "3"); a far house uses its own name. */
export const tagOf = (tags: string[], x: number, far = "") => (x < 0 ? far : (tags[x] ?? String(x + 1)));

/** A list as text: "{B, M}" or "∅". */
export const setText = (labels: Labels, tags: string[], s: number[]) =>
  s.length === 0 ? labels.emptySet : fill(labels.setText, { items: map(s, (x) => tagOf(tags, x)).join(", ") });

/** "∈" / "∉" and "ada di" / "tidak ada di". */
const sign = (labels: Labels, isV: boolean) => (isV ? labels.in : labels.notIn);
const word = ({ inWord, notInWord }: Labels, isV: boolean) => (isV ? inWord : notInWord);

/** Everything a clue's sentence may name. */
function clueVars(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard) {
  const t = (x: number) => tagOf(tags, x);
  return match(clueCard)
    .with({ kind: "undang" }, ({ x, y, v }) => ({ h: t(x), h2: t(y), isNegated: !v }))
    .with({ kind: "daftar" }, ({ x }) => ({ h: t(x), set: setText(labels, tags, rowSet(truth, x)), isNegated: false }))
    .with({ kind: "jumlah" }, ({ x, k }) => ({ h: t(x), k, isNegated: false }))
    .with({ kind: "sama" }, ({ x, y }) => ({ h: t(x), h2: t(y), isNegated: false }))
    .with({ kind: "jika" }, ({ a, b, va, vb }) => ({
      h: t(a),
      h2: t(b),
      in1: sign(labels, va),
      in2: sign(labels, vb),
      word1: word(labels, va),
      word2: word(labels, vb),
      isNegated: false,
    }))
    .with({ kind: "satu" }, ({ a, b }) => ({ h: t(a), h2: t(b), isNegated: false }))
    .with({ kind: "diri" }, ({ k }) => ({ k, isNegated: false }))
    .exhaustive();
}

/** The fact a clue states, as written on its plaque. */
export function clueFact(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard) {
  const words = labels.clues[clueCard.kind];
  const { isNegated, ...vars } = clueVars(labels, tags, truth, clueCard);
  return fill(isNegated ? (words.signNot ?? words.sign) : words.sign, vars);
}

/** A clue plaque: the sealed face, or the speaker and the fact. */
export function clueText(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard, isOpen: boolean) {
  const { who } = labels;
  if (clueCard.sealed && !isOpen) return clueCard.kind === "daftar" ? fill(labels.sealList, { h: tagOf(tags, clueCard.x) }) : who[clueCard.who].seal;
  return fill(labels.clueSign, { who: who[clueCard.who].short, fact: clueFact(labels, tags, truth, clueCard) });
}

/** What the speaker says when the clue is read (a toast). */
export function clueSay(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard) {
  const { clues, who } = labels;
  const words = clues[clueCard.kind];
  const { isNegated, ...vars } = clueVars(labels, tags, truth, clueCard);
  return fill(isNegated ? (words.sayNot ?? words.say) : words.say, { ...vars, who: who[clueCard.who].full });
}

/** "B ∈ g(B)" or "B ∉ g(B)" in a sentence. */
export const ownFact = ({ ownIn, ownOut }: Labels, h: string, isOn: boolean) => fill(isOn ? ownIn : ownOut, { h });

/** "B ∈ Ā" or "B ∉ Ā" in a sentence. */
export const abarFact = ({ abarIn, abarOut }: Labels, h: string, isInside: boolean) => fill(isInside ? abarIn : abarOut, { h });
