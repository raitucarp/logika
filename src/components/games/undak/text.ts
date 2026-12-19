import { find, includes, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import { direct, middle, need, type Conflict, type Need } from "./rules";
import type { RoundInfo, Slip } from "./round";
import type { Phase } from "./state";
import type { Kind, Labels } from "./types";

/** Turns punden state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const kindName = (labels: Labels, kind: Kind) => labels[`kind${upperFirst(kind)}`];
export const kindDef = (labels: Labels, kind: Kind) => labels[`kindDef${upperFirst(kind)}`];

/** The order the lontar currently describes: ≤ minus its diagonal is strict, < plus the diagonal is partial. */
export const shownKind = ({ spec }: RoundInfo, phase: Phase): Kind =>
  match({ ledger: spec.ledger, phase })
    .with({ ledger: "strip", phase: "strip" }, () => spec.kind)
    .with({ ledger: "strip" }, () => "strict" as const)
    .with({ ledger: "close", phase: "settled" }, () => "partial" as const)
    .otherwise(() => spec.kind);

const cardList = ({ spec, label }: RoundInfo, { listJoin, cardEmpty }: Labels, id: string) => {
  const below = find(spec.stones, { id })?.card ?? [];
  return below.length ? join(map(below, label), listJoin) : cardEmpty;
};

/** A rule slip's glyph follows the ledger: burned diagonals leave <, carved diagonals turn < into ≤. */
const ruleGlyph = ({ spec, glyph }: RoundInfo, { rel }: Slip, phase: Phase) =>
  match({ ledger: spec.ledger, phase })
    .with({ ledger: "strip" }, ({ phase: p }) => glyph(p === "strip" ? rel : "<"))
    .with({ ledger: "close", phase: "settled" }, () => glyph("≤"))
    .otherwise(() => glyph(rel));

export function slipText(info: RoundInfo, labels: Labels, slip: Slip, phase: Phase) {
  const { pair, kind, line } = slip;
  const { label, glyph } = info;
  const [x, y] = map(pair, label);
  return match(kind)
    .with("rule", () => `${x} ${ruleGlyph(info, slip, phase)} ${y}`)
    .with("diag", "decoy", () => `${x} ${glyph("≤")} ${y}`)
    .with("card", () => fill(labels.cardSlip, { x, list: cardList(info, labels, pair[0]) }))
    .with("law", () => line ?? "")
    .exhaustive();
}

export function slipNote(info: RoundInfo, labels: Labels, slip: Slip) {
  const { pair, kind, rel } = slip;
  const { slipLt, slipLe, slipDiag, slipDecoy, slipCard } = labels;
  const { label, spec } = info;
  const [x, y] = map(pair, label);
  return match(kind)
    .with("rule", () => fill(rel === "<" ? slipLt : slipLe, { x, y }))
    .with("diag", () => fill(slipDiag, { x }))
    .with("decoy", () => fill(slipDecoy, { x, y }))
    .with("card", () => fill(slipCard, { x, list: cardList(info, labels, pair[0]) }))
    .with("law", () => spec.lawNote ?? "")
    .exhaustive();
}

/** Why `lo` must stand lower than `hi`: the slip, the card, the meaning of the relation, or a chain. */
function belowText(info: RoundInfo, labels: Labels, lo: string, hi: string) {
  const { label, glyph, spec, order } = info;
  const vars = { x: label(lo), y: label(hi), rel: glyph("<") };
  if (!direct(order, lo, hi)) return fill(labels.belowChain, { ...vars, z: label(middle(order, lo, hi) ?? lo) });
  const isInCard = includes(find(spec.stones, { id: hi })?.card ?? [], lo);
  return match(spec.relation)
    .with("list", () => fill(labels.belowList, { ...vars, rel: glyph(find(order.edges, { x: lo, y: hi })?.isStrict ? "<" : "≤") }))
    .with("cards", () => fill(isInCard ? labels.belowCardIn : labels.belowCardOut, vars))
    .with("subset", () => fill(labels.belowSubset, vars))
    .with("divides", () => fill(labels.belowDivides, vars))
    .with("length", () => fill(labels.belowLength, vars))
    .with("prefix", () => fill(labels.belowPrefix, vars))
    .exhaustive();
}

const tieText = ({ spec, label }: RoundInfo, labels: Labels, x: string, y: string) => {
  const template = match(spec.relation)
    .with("list", () => labels.tieList)
    .with("divides", () => labels.tieDivides)
    .with("length", () => labels.tieLength)
    .otherwise(() => labels.tieAny);
  return fill(template, { x: label(x), y: label(y) });
};

/** Kind explanation of a refused stone: which rule, read as the concept it is. */
export function explainConflict(info: RoundInfo, labels: Labels, conflict: Conflict, t: number) {
  const { ty, kind } = conflict;
  const { whySame, whySelf, whySelfCycle, whyClashStrict, whyClashTie } = labels;
  const { label, glyph, order } = info;
  const vars = { x: label(conflict.x), y: label(conflict.y), rel: glyph("<"), le: glyph("≤") };
  const lower = (lo: string, hi: string) =>
    t === ty ? fill(whySame, { x: label(lo), y: label(hi), rel: glyph("<") }) : belowText(info, labels, lo, hi);
  return match(kind)
    .with("self", () => fill(direct(order, conflict.x, conflict.x) ? whySelf : whySelfCycle, vars))
    .with("clash", () => fill(order.m[conflict.x][conflict.y] === 2 || order.m[conflict.y][conflict.x] === 2 ? whyClashStrict : whyClashTie, vars))
    .with("tie", () => tieText(info, labels, conflict.x, conflict.y))
    .with("below", () => lower(conflict.x, conflict.y))
    .with("above", () => lower(conflict.y, conflict.x))
    .with("free", () => "")
    .exhaustive();
}

/** How the stone in hand compares with another (hover note). */
export function relNote(info: RoundInfo, labels: Labels, held: string, other: string) {
  const { relBelow, relAbove, relTie, relFree, relClash } = labels;
  const { order, label, glyph } = info;
  const template = match(need(order, held, other))
    .with("below", () => relBelow)
    .with("above", () => relAbove)
    .with("tie", () => relTie)
    .with("free", () => relFree)
    .with("clash", () => relClash)
    .exhaustive();
  return fill(template, { x: label(held), y: label(other), rel: glyph("<") });
}

/** Sign beside a standing stone's name: where it must be relative to the stone in hand. */
export const tagOf = ({ tagBelow, tagAbove, tagTie, tagFree, tagClash }: Labels, need: Need) =>
  match(need)
    .with("below", () => tagBelow)
    .with("above", () => tagAbove)
    .with("tie", () => tagTie)
    .with("free", () => tagFree)
    .with("clash", () => tagClash)
    .exhaustive();

export const NEEDS: Need[] = ["below", "above", "tie", "free", "clash"];
