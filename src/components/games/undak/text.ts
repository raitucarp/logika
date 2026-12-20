import { constant, find, includes } from "lodash-es";
import { match } from "ts-pattern";
import { direct, middle, need, type Conflict, type Need } from "./rules";
import type { RoundInformation } from "./round";
import type { Labels } from "./types";
import { fill } from "./text-fill";

/** Turns punden state into in-world Unicode text and teaching messages. */


/** Why `lo` must stand lower than `hi`: the slip, the card, the meaning of the relation, or a chain. */
function belowText(information: RoundInformation, labels: Labels, low: string, high: string) {
  const { label, glyph, specification, order } = information;
  const variables = { x: label(low), y: label(high), rel: glyph("<") };
  if (!direct(order, low, high))
    return fill(labels.belowChain, { ...variables, z: label(middle(order, low, high) ?? low) });
  const isInCard = includes(find(specification.stones, { id: high })?.card ?? [], low);
  const whenList = () =>
    fill(labels.belowList, { ...variables, rel: glyph(find(order.edges, { x: low, y: high })?.isStrict ? "<" : "≤") });
  const whenCards = () => fill(isInCard ? labels.belowCardIn : labels.belowCardOut, variables);
  const whenSubset = () => fill(labels.belowSubset, variables);
  const whenDivides = () => fill(labels.belowDivides, variables);
  const whenLength = () => fill(labels.belowLength, variables);
  const whenPrefix = () => fill(labels.belowPrefix, variables);
  return match(specification.relation)
    .with("list", whenList)
    .with("cards", whenCards)
    .with("subset", whenSubset)
    .with("divides", whenDivides)
    .with("length", whenLength)
    .with("prefix", whenPrefix)
    .exhaustive();
}

const tieText = ({ specification, label }: RoundInformation, labels: Labels, x: string, y: string) => {
  const template = match(specification.relation)
    .with("list", constant(labels.tieList))
    .with("divides", constant(labels.tieDivides))
    .with("length", constant(labels.tieLength))
    .otherwise(constant(labels.tieAny));
  return fill(template, { x: label(x), y: label(y) });
};

/** Kind explanation of a refused stone: which rule, read as the concept it is. */
export function explainConflict(information: RoundInformation, labels: Labels, conflict: Conflict, terrace: number) {
  const { targetTerrace, kind } = conflict;
  const { whySame, whySelf, whySelfCycle, whyClashStrict, whyClashTie } = labels;
  const { label, glyph, order } = information;
  const variables = { x: label(conflict.x), y: label(conflict.y), rel: glyph("<"), le: glyph("≤") };
  const lower = (low: string, high: string) =>
    terrace === targetTerrace
      ? fill(whySame, { x: label(low), y: label(high), rel: glyph("<") })
      : belowText(information, labels, low, high);
  const whenSelf = () => fill(direct(order, conflict.x, conflict.x) ? whySelf : whySelfCycle, variables);
  const whenClash = () =>
    fill(
      order.matrix[conflict.x][conflict.y] === 2 || order.matrix[conflict.y][conflict.x] === 2
        ? whyClashStrict
        : whyClashTie,
      variables
    );
  const whenTie = () => tieText(information, labels, conflict.x, conflict.y);
  const whenBelow = () => lower(conflict.x, conflict.y);
  const whenAbove = () => lower(conflict.y, conflict.x);
  return match(kind)
    .with("self", whenSelf)
    .with("clash", whenClash)
    .with("tie", whenTie)
    .with("below", whenBelow)
    .with("above", whenAbove)
    .with("free", constant(""))
    .exhaustive();
}

/** How the stone in hand compares with another (hover note). */
export function relationNote(information: RoundInformation, labels: Labels, held: string, other: string) {
  const { relationBelow, relationAbove, relationTie, relationFree, relationClash } = labels;
  const { order, label, glyph } = information;
  const template = match(need(order, held, other))
    .with("below", constant(relationBelow))
    .with("above", constant(relationAbove))
    .with("tie", constant(relationTie))
    .with("free", constant(relationFree))
    .with("clash", constant(relationClash))
    .exhaustive();
  return fill(template, { x: label(held), y: label(other), rel: glyph("<") });
}

/** Sign beside a standing stone's name: where it must be relative to the stone in hand. */
export const tagOf = ({ tagBelow, tagAbove, tagTie, tagFree, tagClash }: Labels, need: Need) =>
  match(need)
    .with("below", constant(tagBelow))
    .with("above", constant(tagAbove))
    .with("tie", constant(tagTie))
    .with("free", constant(tagFree))
    .with("clash", constant(tagClash))
    .exhaustive();

export const NEEDS: Need[] = ["below", "above", "tie", "free", "clash"];
