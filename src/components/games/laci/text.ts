import { includes } from "lodash-es";
import { match } from "ts-pattern";
import { bitsOf, codeOf, drawerOf, lowest, nums, pairCode, tri, unpair } from "./rules";
import type { Labels, Scheme, Spec, Step } from "./types";

/** Turns ledger arithmetic into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** "⟨1,2⟩", "⟨1,0,1⟩", "2/4", "011" or the empty string's sign, by the shape of the id. */
export function itemText(labels: Labels, id: string) {
  const { fractionText, pairText, tripleText, emptyString } = labels;
  const [a, b, c] = nums(id);
  if (includes(id, "/")) return fill(fractionText, { p: a, q: b });
  if (includes(id, ",")) return c === undefined ? fill(pairText, { n: a, m: b }) : fill(tripleText, { n: a, m: b, k: c });
  return bitsOf(id) === "" ? emptyString : id;
}

/** Where a string of length len starts, and its place (from 1) among strings of that length. */
const binVars = (bits: string) => ({ len: bits.length, before: 2 ** bits.length - 2, pos: (bits.length > 0 ? parseInt(bits, 2) : 0) + 1 });

/** Why an item belongs in its drawer (the rule worked out for this item). */
export function whyText(labels: Labels, scheme: Scheme, id: string, placed: Record<number, string[]>) {
  const { whyBebas, whyZigzag, whyPecahan, whyPecahanDup, whyBinerEmpty, whyBiner, whyTripel } = labels;
  const item = itemText(labels, id);
  const code = codeOf(scheme, id) ?? 0;
  const [a, b, c] = nums(id);
  return match(scheme)
    .with("bebas", () => fill(whyBebas, { item, code: drawerOf(placed, id) ?? "?" }))
    .with("zigzag", () => fill(whyZigzag, { item, n: a, m: b, s: a + b, t: tri(a + b), code }))
    .with("pecahan", () => {
      const [p, q] = lowest(a, b);
      const low = itemText(labels, `${p}/${q}`);
      return fill(p === a ? whyPecahan : whyPecahanDup, { item, low, p, q, m: q - 1, code });
    })
    .with("biner", () => (bitsOf(id) === "" ? whyBinerEmpty : fill(whyBiner, { item, code, ...binVars(bitsOf(id)) })))
    .with("tripel", () => fill(whyTripel, { item, n: a, m: b, k: c, c: pairCode(a, b), code }))
    .exhaustive();
}

/** How a code is read back: the largest triangular number, then the steps down to the left. */
function unpairVars(code: number) {
  const [n, m] = unpair(code);
  return { code, n, m, s: n + m, t: tri(n + m) };
}

/** How the code of a decode order is read back, at click `part` (triples take two). */
export function decodeText(labels: Labels, scheme: Scheme, code: number, part: number, answer: string) {
  const { decodePecahan, decodeBiner, decodeTripel, decodeZigzag } = labels;
  const item = itemText(labels, answer);
  const v = unpairVars(code);
  return match(scheme)
    .with("pecahan", () => fill(decodePecahan, { ...v, q: v.m + 1, item }))
    .with("biner", () => fill(decodeBiner, { code, item, ...binVars(bitsOf(answer)) }))
    .with("tripel", () =>
      part === 0
        ? fill(decodeTripel, { ...v, a: v.n, k: v.m })
        : fill(decodeZigzag, { ...unpairVars(v.n), item: itemText(labels, unpair(v.n).join(",")) })
    )
    .with("bebas", "zigzag", () => fill(decodeZigzag, { ...v, item }))
    .exhaustive();
}

/** The counter board: who asks, the item or code in large type, and what to do. */
export function deskText(labels: Labels, spec: Spec, step: Step, at: { readonly item: number; readonly chain: number; readonly sent: number }) {
  const { tataHint, scheme } = spec;
  const { deskTata, subTata, deskAsk, subAsk, deskCode, codeBig, subCode, subCodeNext, deskUji, rules, subUji } = labels;
  return match(step)
    .with({ kind: "tata" }, ({ items }) => ({
      title: fill(deskTata, { i: Math.min(at.item + 1, items.length), n: items.length }),
      big: itemText(labels, items[Math.min(at.item, items.length - 1)] ?? ""),
      sub: tataHint ?? subTata[scheme],
    }))
    .with({ kind: "pesan" }, ({ ask, code }) =>
      ask !== undefined
        ? { title: deskAsk, big: itemText(labels, ask), sub: subAsk }
        : {
            title: deskCode,
            big: fill(codeBig, { code: code ?? 0 }),
            sub: at.chain === 0 ? subCode : fill(subCodeNext, { a: unpair(code ?? 0)[0] }),
          }
    )
    .with({ kind: "uji" }, ({ rule }) => ({ title: deskUji, big: rules[rule].sign, sub: fill(subUji, { sent: at.sent }) }))
    .exhaustive();
}

/** The line read when a step opens. */
export const introText = (labels: Labels, step: Step) =>
  step.call ??
  match(step)
    .with({ kind: "tata" }, ({ items }) => fill(labels.introTata, { n: items.length }))
    .with({ kind: "pesan" }, ({ ask, code }) =>
      ask !== undefined ? fill(labels.introAsk, { item: itemText(labels, ask) }) : fill(labels.introCode, { code: code ?? 0 })
    )
    .with({ kind: "uji" }, ({ rule }) => fill(labels.introUji, { rule: labels.rules[rule].sign }))
    .exhaustive();
