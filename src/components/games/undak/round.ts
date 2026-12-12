import { filter, find, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { minHeight } from "./height";
import { edgesOf } from "./relations";
import { impossible, makeOrder, type Order } from "./rules";
import type { Rel, RoundSpec } from "./types";

/**
 * Everything derived once per round: the order (closure of the rules), the
 * lowest possible punden, whether no punden can satisfy it, and the slips of
 * the lontar and of the basket.
 */

export type SlipKind = "rule" | "card" | "law" | "diag" | "decoy";

export interface Slip {
  kind: SlipKind;
  /** `[x, y]` for rule, diag and decoy slips; `[x, x]` for a card. */
  pair: [string, string];
  rel: Rel;
  /** Law slips: the line itself. */
  line?: string;
}

export interface RoundInfo {
  spec: RoundSpec;
  order: Order;
  par: number | null;
  impossible: boolean;
  slips: Slip[];
  basket: Slip[];
  label: (id: string) => string;
  glyph: (rel: Rel) => string;
}

const lontarOf = (r: RoundSpec): Slip[] =>
  match(r.relation)
    .with("list", () => map(r.rules ?? [], ([x, rel, y]): Slip => ({ kind: x === y ? "diag" : "rule", pair: [x, y], rel })))
    .with("cards", () => map(r.stones, (s): Slip => ({ kind: "card", pair: [s.id, s.id], rel: "<" })))
    .otherwise(() => map(r.law ?? [], (line): Slip => ({ kind: "law", pair: ["", ""], rel: "≤", line })));

/** Close rounds: every x ≤ x plus the decoys, shuffled the same way every time. */
const basketOf = (r: RoundSpec): Slip[] =>
  r.ledger !== "close"
    ? []
    : sortBy(
        [
          ...map(r.stones, (s): Slip => ({ kind: "diag", pair: [s.id, s.id], rel: "≤" })),
          ...map(r.decoys ?? [], (pair): Slip => ({ kind: "decoy", pair, rel: "≤" })),
        ],
        (s) => `${s.pair[1]}${s.pair[0]}`
      );

export function roundInfo(r: RoundSpec): RoundInfo {
  const order = makeOrder(map(r.stones, "id"), r.kind, edgesOf(r));
  const [strict, loose] = r.glyphs ?? ["<", "≤"];
  return {
    spec: r,
    order,
    par: minHeight(order, r.width),
    impossible: impossible(order),
    slips: lontarOf(r),
    basket: basketOf(r),
    label: (id) => find(r.stones, { id })?.label ?? id,
    glyph: (rel) => (rel === "<" ? strict : loose),
  };
}

/** Diagonal slips still on the lontar (strip rounds). */
export const unburned = (info: RoundInfo, burned: number[]) =>
  filter(map(info.slips, (s, i) => ({ s, i })), ({ s, i }) => s.kind === "diag" && !burned.includes(i));

/** Diagonal slips still in the basket (close rounds). */
export const unadded = (info: RoundInfo, added: number[]) =>
  filter(map(info.basket, (s, i) => ({ s, i })), ({ s, i }) => s.kind === "diag" && !added.includes(i));
