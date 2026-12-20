import { filter, find, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { minHeight } from "./height";
import { edgesOf } from "./relations";
import { impossible } from "./rules";
import { makeOrder, type Order } from "./order-matrix";
import type { OtherRelation, RoundSpecification, RuleSpecification, StoneSpecification } from "./types";

interface IsUnburnedDiagonalInput {
  slip: Slip;
  index: number;
}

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
  readonly relation: OtherRelation;
  /** Law slips: the line itself. */
  readonly line?: string;
}

export interface RoundInformation {
  readonly specification: RoundSpecification;
  readonly order: Order;
  readonly par: number | null;
  readonly isImpossible: boolean;
  readonly slips: Slip[];
  readonly basket: Slip[];
  readonly label: (id: string) => string;
  readonly glyph: (relation: OtherRelation) => string;
}

const createRuleSlip = ([x, relation, y]: RuleSpecification): Slip => ({
  kind: x === y ? "diag" : "rule",
  pair: [x, y],
  relation,
});
const createCardSlip = ({ id }: StoneSpecification): Slip => ({ kind: "card", pair: [id, id], relation: "<" });
const createLawSlip = (line: string): Slip => ({ kind: "law", pair: ["", ""], relation: "≤", line });

const lontarOf = (round: RoundSpecification): Slip[] => {
  const whenList = () => map(round.rules ?? [], createRuleSlip);
  const whenCards = () => map(round.stones, createCardSlip);
  const otherwiseLaw = () => map(round.law ?? [], createLawSlip);
  return match(round.relation).with("list", whenList).with("cards", whenCards).otherwise(otherwiseLaw);
};

const createDiagonalSlip = ({ id }: StoneSpecification): Slip => ({ kind: "diag", pair: [id, id], relation: "≤" });
const createDecoySlip = (pair: [string, string]): Slip => ({ kind: "decoy", pair, relation: "≤" });
const readReversedPair = ({ pair }: Slip) => `${pair[1]}${pair[0]}`;

/** Close rounds: every x ≤ x plus the decoys, shuffled the same way every time. */
const basketOf = (round: RoundSpecification): Slip[] =>
  round.ledger !== "close"
    ? []
    : sortBy([...map(round.stones, createDiagonalSlip), ...map(round.decoys ?? [], createDecoySlip)], readReversedPair);

export function roundInformation(round: RoundSpecification): RoundInformation {
  const { kind, glyphs, width } = round;
  const order = makeOrder(map(round.stones, "id"), kind, edgesOf(round));
  const [strict, loose] = glyphs ?? ["<", "≤"];
  return {
    specification: round,
    order,
    par: minHeight(order, width),
    isImpossible: impossible(order),
    slips: lontarOf(round),
    basket: basketOf(round),
    label: (id) => find(round.stones, { id })?.label ?? id,
    glyph: (relation) => (relation === "<" ? strict : loose),
  };
}

const createIndexedSlip = (slip: Slip, index: number) => ({ slip, index });

/** Diagonal slips still on the lontar (strip rounds). */
export const unburned = ({ slips }: RoundInformation, burned: number[]) => {
  const isUnburnedDiagonal = ({ slip, index }: IsUnburnedDiagonalInput) =>
    slip.kind === "diag" && !burned.includes(index);
  return filter(map(slips, createIndexedSlip), isUnburnedDiagonal);
};

/** Diagonal slips still in the basket (close rounds). */
export const unadded = (information: RoundInformation, added: number[]) => {
  const isUnaddedDiagonal = ({ slip, index }: IsUnburnedDiagonalInput) =>
    slip.kind === "diag" && !added.includes(index);
  return filter(map(information.basket, createIndexedSlip), isUnaddedDiagonal);
};
