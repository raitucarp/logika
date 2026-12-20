import { includes } from "lodash-es";
import { match } from "ts-pattern";
import { drawerOf } from "./rules";
import { bitsOf, codeOf, lowest, numbers, pairCode, triangle, unpair } from "./cabinet-codes";
import type { Labels, Scheme, Specification, Step, TataStep, PesanStep, UjiStep } from "./types";

/** Turns ledger arithmetic into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** "⟨1,2⟩", "⟨1,0,1⟩", "2/4", "011" or the empty string's sign, by the shape of the id. */
export function itemText(labels: Labels, id: string) {
  const { fractionText, pairText, tripleText, emptyString } = labels;
  const [first, second, third] = numbers(id);
  if (includes(id, "/")) return fill(fractionText, { p: first, q: second });
  if (includes(id, ","))
    return third === undefined
      ? fill(pairText, { n: first, m: second })
      : fill(tripleText, { n: first, m: second, k: third });
  return bitsOf(id) === "" ? emptyString : id;
}

/** Where a string of length len starts, and its place (from 1) among strings of that length. */
const binVariables = (bits: string) => ({
  len: bits.length,
  before: 2 ** bits.length - 2,
  pos: (bits.length > 0 ? parseInt(bits, 2) : 0) + 1,
});

/** Why an item belongs in its drawer (the rule worked out for this item). */
export function whyText(labels: Labels, scheme: Scheme, id: string, placed: Record<number, string[]>) {
  const { whyBebas, whyZigzag, whyPecahan, whyPecahanDuplicate, whyBinerEmpty, whyBiner, whyTripel } = labels;
  const item = itemText(labels, id);
  const code = codeOf(scheme, id) ?? 0;
  const [first, second, third] = numbers(id);
  const whenBebas = () => fill(whyBebas, { item, code: drawerOf(placed, id) ?? "?" });
  const whenZigzag = () =>
    fill(whyZigzag, { item, n: first, m: second, s: first + second, t: triangle(first + second), code });
  const whenPecahanReason = () => {
    const [numerator, denominator] = lowest(first, second);
    const low = itemText(labels, `${numerator}/${denominator}`);
    return fill(numerator === first ? whyPecahan : whyPecahanDuplicate, {
      item,
      low,
      p: numerator,
      q: denominator,
      m: denominator - 1,
      code,
    });
  };
  const whenBinerReason = () =>
    bitsOf(id) === "" ? whyBinerEmpty : fill(whyBiner, { item, code, ...binVariables(bitsOf(id)) });
  const whenTripelReason = () =>
    fill(whyTripel, { item, n: first, m: second, k: third, c: pairCode(first, second), code });
  return match(scheme)
    .with("bebas", whenBebas)
    .with("zigzag", whenZigzag)
    .with("pecahan", whenPecahanReason)
    .with("biner", whenBinerReason)
    .with("tripel", whenTripelReason)
    .exhaustive();
}

/** How a code is read back: the largest triangular number, then the steps down to the left. */
function unpairVariables(code: number) {
  const [row, column] = unpair(code);
  return { code, n: row, m: column, s: row + column, t: triangle(row + column) };
}

/** How the code of a decode order is read back, at click `part` (triples take two). */
export function decodeText(labels: Labels, scheme: Scheme, code: number, part: number, answer: string) {
  const { decodePecahan, decodeBiner, decodeTripel, decodeZigzag } = labels;
  const item = itemText(labels, answer);
  const variables = unpairVariables(code);
  const whenPecahanDecoded = () => fill(decodePecahan, { ...variables, q: variables.m + 1, item });
  const whenBinerDecoded = () => fill(decodeBiner, { code, item, ...binVariables(bitsOf(answer)) });
  const whenTripelDecoded = () =>
    part === 0
      ? fill(decodeTripel, { ...variables, a: variables.n, k: variables.m })
      : fill(decodeZigzag, { ...unpairVariables(variables.n), item: itemText(labels, unpair(variables.n).join(",")) });
  const whenBebasOrZigzag = () => fill(decodeZigzag, { ...variables, item });
  return match(scheme)
    .with("pecahan", whenPecahanDecoded)
    .with("biner", whenBinerDecoded)
    .with("tripel", whenTripelDecoded)
    .with("bebas", "zigzag", whenBebasOrZigzag)
    .exhaustive();
}

interface DeskTextAt {
  readonly item: number;
  readonly chain: number;
  readonly sent: number;
}

/** The counter board: who asks, the item or code in large type, and what to do. */
export function deskText(labels: Labels, specification: Specification, step: Step, at: DeskTextAt) {
  const { tataHint, scheme } = specification;
  const { deskTata, subTata, deskAsk, subAsk, deskCode, codeBig, subCode, subCodeNext, deskUji, rules, subUji } =
    labels;
  const whenTataDesk = ({ items }: TataStep) => ({
    title: fill(deskTata, { i: Math.min(at.item + 1, items.length), n: items.length }),
    big: itemText(labels, items[Math.min(at.item, items.length - 1)] ?? ""),
    sub: tataHint ?? subTata[scheme],
  });
  const whenPesanDesk = ({ ask, code }: PesanStep) =>
    ask !== undefined
      ? { title: deskAsk, big: itemText(labels, ask), sub: subAsk }
      : {
          title: deskCode,
          big: fill(codeBig, { code: code ?? 0 }),
          sub: at.chain === 0 ? subCode : fill(subCodeNext, { a: unpair(code ?? 0)[0] }),
        };
  const whenUjiDesk = ({ rule }: UjiStep) => ({
    title: deskUji,
    big: rules[rule].sign,
    sub: fill(subUji, { sent: at.sent }),
  });
  return match(step)
    .with({ kind: "tata" }, whenTataDesk)
    .with({ kind: "pesan" }, whenPesanDesk)
    .with({ kind: "uji" }, whenUjiDesk)
    .exhaustive();
}

/** The line read when a step opens. */
export const introText = (labels: Labels, step: Step) => {
  const whenTataIntro = ({ items }: TataStep) => fill(labels.introTata, { n: items.length });
  const whenPesanIntro = ({ ask, code }: PesanStep) =>
    ask !== undefined
      ? fill(labels.introAsk, { item: itemText(labels, ask) })
      : fill(labels.introCode, { code: code ?? 0 });
  const whenUjiIntro = ({ rule }: UjiStep) => fill(labels.introUji, { rule: labels.rules[rule].sign });
  return (
    step.call ??
    match(step)
      .with({ kind: "tata" }, whenTataIntro)
      .with({ kind: "pesan" }, whenPesanIntro)
      .with({ kind: "uji" }, whenUjiIntro)
      .exhaustive()
  );
};
