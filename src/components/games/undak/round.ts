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
  readonly kind: SlipKind;
  /** `[x, y]` for rule, diag and decoy slips; `[x, x]` for a card. */
  readonly pair: [string, string];
  readonly rel: Rel;
  /** Law slips: the line itself. */
  readonly line?: string;
}

export interface RoundInfo {
  readonly spec: RoundSpec;
  readonly order: Order;
  readonly par: number | null;
  readonly isImpossible: boolean;
  readonly slips: Slip[];
  readonly basket: Slip[];
  readonly label: (id: string) => string;
  readonly glyph: (rel: Rel) => string;
}

const lontarOf = (round: RoundSpec): Slip[] =>
  match(round.relation)
    .with("list", () => map(round.rules ?? [], ([x, rel, y]): Slip => ({ kind: x === y ? "diag" : "rule", pair: [x, y], rel })))
    .with("cards", () => map(round.stones, ({ id }): Slip => ({ kind: "card", pair: [id, id], rel: "<" })))
    .otherwise(() => map(round.law ?? [], (line): Slip => ({ kind: "law", pair: ["", ""], rel: "≤", line })));

/** Close rounds: every x ≤ x plus the decoys, shuffled the same way every time. */
const basketOf = (round: RoundSpec): Slip[] =>
  round.ledger !== "close"
    ? []
    : sortBy(
        [
          ...map(round.stones, ({ id }): Slip => ({ kind: "diag", pair: [id, id], rel: "≤" })),
          ...map(round.decoys ?? [], (pair): Slip => ({ kind: "decoy", pair, rel: "≤" })),
        ],
        ({ pair }) => `${pair[1]}${pair[0]}`
      );

export function roundInfo(round: RoundSpec): RoundInfo {
  const { kind, glyphs, width } = round;
  const order = makeOrder(map(round.stones, "id"), kind, edgesOf(round));
  const [strict, loose] = glyphs ?? ["<", "≤"];
  return {
    spec: round,
    order,
    par: minHeight(order, width),
    isImpossible: impossible(order),
    slips: lontarOf(round),
    basket: basketOf(round),
    label: (id) => find(round.stones, { id })?.label ?? id,
    glyph: (rel) => (rel === "<" ? strict : loose),
  };
}

/** Diagonal slips still on the lontar (strip rounds). */
export const unburned = ({ slips }: RoundInfo, burned: number[]) =>
  filter(map(slips, (slip, index) => ({ s: slip, i: index })), ({ s, i }) => s.kind === "diag" && !burned.includes(i));

/** Diagonal slips still in the basket (close rounds). */
export const unadded = (info: RoundInfo, added: number[]) =>
  filter(map(info.basket, (slip, index) => ({ s: slip, i: index })), ({ s, i }) => s.kind === "diag" && !added.includes(i));
