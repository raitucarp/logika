import { match } from "ts-pattern";
import type { Labels, Order, Pair } from "./types";

interface WhenTakarInput {
  pair: Pair;
}

interface WhenTambahOrKaliInput {
  x: Pair;
  y: Pair;
}

interface WhenAntaraInput {
  low: Pair;
  high: Pair;
}

interface WhenUtuhInput {
  wholeNumber: number;
}

/** Turns blends and orders into in-world Unicode text (also used inside `$…$` of the toasts). */

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A whole number with a true minus sign (−3). */
export const number = (integer: number) => (integer < 0 ? `−${-integer}` : String(integer || 0));

/** A factor of a product: negative numbers in brackets, (−3). */
export const factor = (integer: number) => (integer < 0 ? `(${number(integer)})` : number(integer));

export const pairText = ({ pairText }: Labels, pair: Pair) =>
  fill(pairText, { a: number(pair[0]), b: number(pair[1]) });

/** "x × y = z" for a check by products. */
export const productText = ({ product }: Labels, x: number, y: number) =>
  fill(product, { x: factor(x), y: factor(y), z: number(x * y) });

const whenUtuh = ({ wholeNumber }: WhenUtuhInput) => ({ n: number(wholeNumber) });

/** The order as written on Depati Ali's board. */
export function orderText(labels: Labels, order: Order) {
  const textOf = (pair: Pair) => pairText(labels, pair);
  const whenTakar = ({ pair }: WhenTakarInput) => ({ p: textOf(pair) });
  const whenTambahOrKali = ({ x, y }: WhenTambahOrKaliInput) => ({ x: textOf(x), y: textOf(y) });
  const whenAntara = ({ low, high }: WhenAntaraInput) => ({ lo: textOf(low), hi: textOf(high) });
  const variables = match(order)
    .with({ kind: "takar" }, whenTakar)
    .with({ kind: "tambah" }, { kind: "kali" }, whenTambahOrKali)
    .with({ kind: "antara" }, whenAntara)
    .with({ kind: "utuh" }, whenUtuh)
    .exhaustive();
  return fill(labels.order[order.kind], variables);
}

/** The small line under the current order: the next order ("…" when more follow), or "last order". */
export function nextText(labels: Labels, orders: Order[], index: number) {
  const { boardDone, boardLast, boardNextMore, boardNext } = labels;
  if (index >= orders.length) return boardDone;
  const next = orders[index + 1];
  if (!next) return boardLast;
  return fill(index + 2 < orders.length ? boardNextMore : boardNext, { next: orderText(labels, next) });
}

/** The line read when an order opens: its own words first, then the general instruction. */
export function introText(labels: Labels, order: Order) {
  const general = fill(labels.intro[order.kind], { order: orderText(labels, order) });
  return order.say ? `${order.say} ${general}` : general;
}
