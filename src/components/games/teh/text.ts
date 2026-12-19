import { match } from "ts-pattern";
import type { Labels, Order, Pair } from "./types";

/** Turns blends and orders into in-world Unicode text (also used inside `$…$` of the toasts). */

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A whole number with a true minus sign (−3). */
export const num = (n: number) => (n < 0 ? `−${-n}` : String(n || 0));

/** A factor of a product: negative numbers in brackets, (−3). */
export const factor = (n: number) => (n < 0 ? `(${num(n)})` : num(n));

export const pairText = ({ pairText }: Labels, pair: Pair) => fill(pairText, { a: num(pair[0]), b: num(pair[1]) });

/** "x × y = z" for a check by products. */
export const productText = ({ product }: Labels, x: number, y: number) => fill(product, { x: factor(x), y: factor(y), z: num(x * y) });

/** The order as written on Depati Ali's board. */
export function orderText(labels: Labels, order: Order) {
  const p = (pair: Pair) => pairText(labels, pair);
  const vars = match(order)
    .with({ kind: "takar" }, ({ pair }) => ({ p: p(pair) }))
    .with({ kind: "tambah" }, { kind: "kali" }, ({ x, y }) => ({ x: p(x), y: p(y) }))
    .with({ kind: "antara" }, ({ lo, hi }) => ({ lo: p(lo), hi: p(hi) }))
    .with({ kind: "utuh" }, ({ n }) => ({ n: num(n) }))
    .exhaustive();
  return fill(labels.order[order.kind], vars);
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
