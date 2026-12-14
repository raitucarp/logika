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
const sign = (labels: Labels, v: boolean) => (v ? labels.in : labels.notIn);
const word = (labels: Labels, v: boolean) => (v ? labels.inWord : labels.notInWord);

/** Everything a clue's sentence may name. */
function clueVars(labels: Labels, tags: string[], truth: Matrix, c: ClueCard) {
  const t = (x: number) => tagOf(tags, x);
  return match(c)
    .with({ kind: "undang" }, (x) => ({ h: t(x.x), h2: t(x.y), not: !x.v }))
    .with({ kind: "daftar" }, (x) => ({ h: t(x.x), set: setText(labels, tags, rowSet(truth, x.x)), not: false }))
    .with({ kind: "jumlah" }, (x) => ({ h: t(x.x), k: x.k, not: false }))
    .with({ kind: "sama" }, (x) => ({ h: t(x.x), h2: t(x.y), not: false }))
    .with({ kind: "jika" }, (x) => ({
      h: t(x.a),
      h2: t(x.b),
      in1: sign(labels, x.va),
      in2: sign(labels, x.vb),
      word1: word(labels, x.va),
      word2: word(labels, x.vb),
      not: false,
    }))
    .with({ kind: "satu" }, (x) => ({ h: t(x.a), h2: t(x.b), not: false }))
    .with({ kind: "diri" }, (x) => ({ k: x.k, not: false }))
    .exhaustive();
}

/** The fact a clue states, as written on its plaque. */
export function clueFact(labels: Labels, tags: string[], truth: Matrix, c: ClueCard) {
  const words = labels.clues[c.kind];
  const { not, ...vars } = clueVars(labels, tags, truth, c);
  return fill(not ? (words.signNot ?? words.sign) : words.sign, vars);
}

/** A clue plaque: the sealed face, or the speaker and the fact. */
export function clueText(labels: Labels, tags: string[], truth: Matrix, c: ClueCard, open: boolean) {
  if (c.sealed && !open) return c.kind === "daftar" ? fill(labels.sealList, { h: tagOf(tags, c.x) }) : labels.who[c.who].seal;
  return fill(labels.clueSign, { who: labels.who[c.who].short, fact: clueFact(labels, tags, truth, c) });
}

/** What the speaker says when the clue is read (a toast). */
export function clueSay(labels: Labels, tags: string[], truth: Matrix, c: ClueCard) {
  const words = labels.clues[c.kind];
  const { not, ...vars } = clueVars(labels, tags, truth, c);
  return fill(not ? (words.sayNot ?? words.say) : words.say, { ...vars, who: labels.who[c.who].full });
}

/** "B ∈ g(B)" or "B ∉ g(B)" in a sentence. */
export const ownFact = (labels: Labels, h: string, on: boolean) => fill(on ? labels.ownIn : labels.ownOut, { h });

/** "B ∈ Ā" or "B ∉ Ā" in a sentence. */
export const abarFact = (labels: Labels, h: string, inside: boolean) => fill(inside ? labels.abarIn : labels.abarOut, { h });
