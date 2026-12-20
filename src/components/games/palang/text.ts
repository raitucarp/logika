import { map } from "lodash-es";
import { match } from "ts-pattern";
import { rowSet, type Matrix } from "./rules";
import type { ClueCard, Labels } from "./types";

interface WhenUndangInput {
  x: number;
  y: number;
  isMember: boolean;
}

interface WhenDaftarInput {
  x: number;
}

interface WhenJumlahInput {
  x: number;
  memberCount: number;
}

interface WhenSamaInput {
  x: number;
  y: number;
}

interface WhenJikaInput {
  first: number;
  second: number;
  isFirstMember: boolean;
  isSecondMember: boolean;
}

interface WhenSatuInput {
  first: number;
  second: number;
}

interface WhenDiriInput {
  memberCount: number;
}

/** Turns houses, lists and clues into in-world Unicode text and sentences. */

/** Fills `{key}` placeholders; unknown keys (and set braces) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A house's tag ("B", "3"); a far house uses its own name. */
export const tagOf = (tags: string[], x: number, far = "") => (x < 0 ? far : (tags[x] ?? String(x + 1)));

/** A list as text: "{B, M}" or "∅". */
export const setText = (labels: Labels, tags: string[], houses: number[]) => {
  const createItem = (x: number) => tagOf(tags, x);
  return houses.length === 0 ? labels.emptySet : fill(labels.setText, { items: map(houses, createItem).join(", ") });
};

/** "∈" / "∉" and "ada di" / "tidak ada di". */
const sign = (labels: Labels, isMember: boolean) => (isMember ? labels.in : labels.notIn);
const word = ({ inWord, notInWord }: Labels, isMember: boolean) => (isMember ? inWord : notInWord);

const whenDiri = ({ memberCount }: WhenDiriInput) => ({ k: memberCount, isNegated: false });

/** Everything a clue's sentence may name. */
function clueVariables(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard) {
  const tagAt = (x: number) => tagOf(tags, x);
  const whenUndang = ({ x, y, isMember }: WhenUndangInput) => ({ h: tagAt(x), h2: tagAt(y), isNegated: !isMember });
  const whenDaftar = ({ x }: WhenDaftarInput) => ({
    h: tagAt(x),
    set: setText(labels, tags, rowSet(truth, x)),
    isNegated: false,
  });
  const whenJumlah = ({ x, memberCount }: WhenJumlahInput) => ({ h: tagAt(x), k: memberCount, isNegated: false });
  const whenSama = ({ x, y }: WhenSamaInput) => ({ h: tagAt(x), h2: tagAt(y), isNegated: false });
  const whenJika = ({ first, second, isFirstMember, isSecondMember }: WhenJikaInput) => ({
    h: tagAt(first),
    h2: tagAt(second),
    in1: sign(labels, isFirstMember),
    in2: sign(labels, isSecondMember),
    word1: word(labels, isFirstMember),
    word2: word(labels, isSecondMember),
    isNegated: false,
  });
  const whenSatu = ({ first, second }: WhenSatuInput) => ({ h: tagAt(first), h2: tagAt(second), isNegated: false });
  return match(clueCard)
    .with({ kind: "undang" }, whenUndang)
    .with({ kind: "daftar" }, whenDaftar)
    .with({ kind: "jumlah" }, whenJumlah)
    .with({ kind: "sama" }, whenSama)
    .with({ kind: "jika" }, whenJika)
    .with({ kind: "satu" }, whenSatu)
    .with({ kind: "diri" }, whenDiri)
    .exhaustive();
}

/** The fact a clue states, as written on its plaque. */
export function clueFact(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard) {
  const words = labels.clues[clueCard.kind];
  const { isNegated, ...variables } = clueVariables(labels, tags, truth, clueCard);
  return fill(isNegated ? (words.signNot ?? words.sign) : words.sign, variables);
}

/** A clue plaque: the sealed face, or the speaker and the fact. */
export function clueText(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard, isOpen: boolean) {
  const { who } = labels;
  if (clueCard.sealed && !isOpen)
    return clueCard.kind === "daftar" ? fill(labels.sealList, { h: tagOf(tags, clueCard.x) }) : who[clueCard.who].seal;
  return fill(labels.clueSign, { who: who[clueCard.who].short, fact: clueFact(labels, tags, truth, clueCard) });
}

/** What the speaker says when the clue is read (a toast). */
export function clueSay(labels: Labels, tags: string[], truth: Matrix, clueCard: ClueCard) {
  const { clues, who } = labels;
  const words = clues[clueCard.kind];
  const { isNegated, ...variables } = clueVariables(labels, tags, truth, clueCard);
  return fill(isNegated ? (words.sayNot ?? words.say) : words.say, { ...variables, who: who[clueCard.who].full });
}

/** "B ∈ g(B)" or "B ∉ g(B)" in a sentence. */
export const ownFact = ({ ownIn, ownOut }: Labels, houseTag: string, isOn: boolean) =>
  fill(isOn ? ownIn : ownOut, { h: houseTag });

/** "B ∈ Ā" or "B ∉ Ā" in a sentence. */
export const abarFact = ({ abarIn, abarOut }: Labels, houseTag: string, isInside: boolean) =>
  fill(isInside ? abarIn : abarOut, { h: houseTag });
