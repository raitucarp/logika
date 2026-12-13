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

export const kindName = (labels: Labels, kind: Kind) => labels[`kind${upperFirst(kind) as Capitalize<Kind>}`];
export const kindDef = (labels: Labels, kind: Kind) => labels[`kindDef${upperFirst(kind) as Capitalize<Kind>}`];

/** The order the lontar currently describes: ≤ minus its diagonal is strict, < plus the diagonal is partial. */
export const shownKind = (info: RoundInfo, phase: Phase): Kind =>
  match({ ledger: info.spec.ledger, phase })
    .with({ ledger: "strip", phase: "strip" }, () => info.spec.kind)
    .with({ ledger: "strip" }, () => "strict" as const)
    .with({ ledger: "close", phase: "settled" }, () => "partial" as const)
    .otherwise(() => info.spec.kind);

const cardList = (info: RoundInfo, labels: Labels, id: string) => {
  const below = find(info.spec.stones, { id })?.card ?? [];
  return below.length ? join(map(below, info.label), labels.listJoin) : labels.cardEmpty;
};

/** A rule slip's glyph follows the ledger: burned diagonals leave <, carved diagonals turn < into ≤. */
const ruleGlyph = (info: RoundInfo, slip: Slip, phase: Phase) =>
  match({ ledger: info.spec.ledger, phase })
    .with({ ledger: "strip" }, ({ phase: p }) => info.glyph(p === "strip" ? slip.rel : "<"))
    .with({ ledger: "close", phase: "settled" }, () => info.glyph("≤"))
    .otherwise(() => info.glyph(slip.rel));

export function slipText(info: RoundInfo, labels: Labels, slip: Slip, phase: Phase) {
  const [x, y] = map(slip.pair, info.label);
  return match(slip.kind)
    .with("rule", () => `${x} ${ruleGlyph(info, slip, phase)} ${y}`)
    .with("diag", "decoy", () => `${x} ${info.glyph("≤")} ${y}`)
    .with("card", () => fill(labels.cardSlip, { x, list: cardList(info, labels, slip.pair[0]) }))
    .with("law", () => slip.line ?? "")
    .exhaustive();
}

export function slipNote(info: RoundInfo, labels: Labels, slip: Slip) {
  const [x, y] = map(slip.pair, info.label);
  return match(slip.kind)
    .with("rule", () => fill(slip.rel === "<" ? labels.slipLt : labels.slipLe, { x, y }))
    .with("diag", () => fill(labels.slipDiag, { x }))
    .with("decoy", () => fill(labels.slipDecoy, { x, y }))
    .with("card", () => fill(labels.slipCard, { x, list: cardList(info, labels, slip.pair[0]) }))
    .with("law", () => info.spec.lawNote ?? "")
    .exhaustive();
}

/** Why `lo` must stand lower than `hi`: the slip, the card, the meaning of the relation, or a chain. */
function belowText(info: RoundInfo, labels: Labels, lo: string, hi: string) {
  const o = info.order;
  const vars = { x: info.label(lo), y: info.label(hi), rel: info.glyph("<") };
  if (!direct(o, lo, hi)) return fill(labels.belowChain, { ...vars, z: info.label(middle(o, lo, hi) ?? lo) });
  const inCard = includes(find(info.spec.stones, { id: hi })?.card ?? [], lo);
  return match(info.spec.relation)
    .with("list", () => fill(labels.belowList, { ...vars, rel: info.glyph(find(o.edges, { x: lo, y: hi })?.strict ? "<" : "≤") }))
    .with("cards", () => fill(inCard ? labels.belowCardIn : labels.belowCardOut, vars))
    .with("subset", () => fill(labels.belowSubset, vars))
    .with("divides", () => fill(labels.belowDivides, vars))
    .with("length", () => fill(labels.belowLength, vars))
    .with("prefix", () => fill(labels.belowPrefix, vars))
    .exhaustive();
}

const tieText = (info: RoundInfo, labels: Labels, x: string, y: string) => {
  const template = match(info.spec.relation)
    .with("list", () => labels.tieList)
    .with("divides", () => labels.tieDivides)
    .with("length", () => labels.tieLength)
    .otherwise(() => labels.tieAny);
  return fill(template, { x: info.label(x), y: info.label(y) });
};

/** Kind explanation of a refused stone: which rule, read as the concept it is. */
export function explainConflict(info: RoundInfo, labels: Labels, c: Conflict, t: number) {
  const o = info.order;
  const vars = { x: info.label(c.x), y: info.label(c.y), rel: info.glyph("<"), le: info.glyph("≤") };
  const lower = (lo: string, hi: string) =>
    t === c.ty ? fill(labels.whySame, { x: info.label(lo), y: info.label(hi), rel: info.glyph("<") }) : belowText(info, labels, lo, hi);
  return match(c.kind)
    .with("self", () => fill(direct(o, c.x, c.x) ? labels.whySelf : labels.whySelfCycle, vars))
    .with("clash", () => fill(o.m[c.x][c.y] === 2 || o.m[c.y][c.x] === 2 ? labels.whyClashStrict : labels.whyClashTie, vars))
    .with("tie", () => tieText(info, labels, c.x, c.y))
    .with("below", () => lower(c.x, c.y))
    .with("above", () => lower(c.y, c.x))
    .with("free", () => "")
    .exhaustive();
}

/** How the stone in hand compares with another (hover note). */
export function relNote(info: RoundInfo, labels: Labels, held: string, other: string) {
  const template = match(need(info.order, held, other))
    .with("below", () => labels.relBelow)
    .with("above", () => labels.relAbove)
    .with("tie", () => labels.relTie)
    .with("free", () => labels.relFree)
    .with("clash", () => labels.relClash)
    .exhaustive();
  return fill(template, { x: info.label(held), y: info.label(other), rel: info.glyph("<") });
}

/** Tag over a standing stone: where it must be relative to the stone in hand (`short`: the sign alone, set beside the name on phones). */
export const tagOf = (labels: Labels, n: Need, short = false) =>
  match(n)
    .with("below", () => (short ? labels.tagShortBelow : labels.tagBelow))
    .with("above", () => (short ? labels.tagShortAbove : labels.tagAbove))
    .with("tie", () => (short ? labels.tagShortTie : labels.tagTie))
    .with("free", () => (short ? labels.tagShortFree : labels.tagFree))
    .with("clash", () => (short ? labels.tagShortClash : labels.tagClash))
    .exhaustive();

export const NEEDS: Need[] = ["below", "above", "tie", "free", "clash"];
