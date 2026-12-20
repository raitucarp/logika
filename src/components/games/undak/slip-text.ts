import { constant, find, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInformation, Slip } from "./round";
import type { Phase } from "./state";
import type { Kind, Labels } from "./types";
import { fill } from "./text-fill";

interface WhenStripGlyphInput {
  phase: Phase;
}

export const kindName = (labels: Labels, kind: Kind) => labels[`kind${upperFirst(kind)}`];

export const kindDefinition = (labels: Labels, kind: Kind) => labels[`kindDef${upperFirst(kind)}`];

const whenStripKind = () => "strict" as const;

const whenSettledKind = () => "partial" as const;

/** The order the lontar currently describes: ≤ minus its diagonal is strict, < plus the diagonal is partial. */
export const shownKind = ({ specification }: RoundInformation, phase: Phase): Kind =>
  match({ ledger: specification.ledger, phase })
    .with({ ledger: "strip", phase: "strip" }, constant(specification.kind))
    .with({ ledger: "strip" }, whenStripKind)
    .with({ ledger: "close", phase: "settled" }, whenSettledKind)
    .otherwise(constant(specification.kind));

const cardList = ({ specification, label }: RoundInformation, { listJoin, cardEmpty }: Labels, id: string) => {
  const below = find(specification.stones, { id })?.card ?? [];
  return below.length ? join(map(below, label), listJoin) : cardEmpty;
};

/** A rule slip's glyph follows the ledger: burned diagonals leave <, carved diagonals turn < into ≤. */
const ruleGlyph = ({ specification, glyph }: RoundInformation, { relation }: Slip, phase: Phase) => {
  const whenStripGlyph = ({ phase }: WhenStripGlyphInput) => glyph(phase === "strip" ? relation : "<");
  const whenSettledGlyph = () => glyph("≤");
  const otherwiseRelationGlyph = () => glyph(relation);
  return match({ ledger: specification.ledger, phase })
    .with({ ledger: "strip" }, whenStripGlyph)
    .with({ ledger: "close", phase: "settled" }, whenSettledGlyph)
    .otherwise(otherwiseRelationGlyph);
};

export function slipText(information: RoundInformation, labels: Labels, slip: Slip, phase: Phase) {
  const { pair, kind, line } = slip;
  const { label, glyph } = information;
  const [x, y] = map(pair, label);
  const whenRuleText = () => `${x} ${ruleGlyph(information, slip, phase)} ${y}`;
  const whenDiagonalText = () => `${x} ${glyph("≤")} ${y}`;
  const whenCardText = () => fill(labels.cardSlip, { x, list: cardList(information, labels, pair[0]) });
  return match(kind)
    .with("rule", whenRuleText)
    .with("diag", "decoy", whenDiagonalText)
    .with("card", whenCardText)
    .with("law", constant(line ?? ""))
    .exhaustive();
}

export function slipNote(information: RoundInformation, labels: Labels, slip: Slip) {
  const { pair, kind, relation } = slip;
  const { slipLess, slipLessOrEqual, slipDiagonal, slipDecoy, slipCard } = labels;
  const { label, specification } = information;
  const [x, y] = map(pair, label);
  const whenRuleNote = () => fill(relation === "<" ? slipLess : slipLessOrEqual, { x, y });
  const whenDiagonalNote = () => fill(slipDiagonal, { x });
  const whenDecoy = () => fill(slipDecoy, { x, y });
  const whenCardNote = () => fill(slipCard, { x, list: cardList(information, labels, pair[0]) });
  return match(kind)
    .with("rule", whenRuleNote)
    .with("diag", whenDiagonalNote)
    .with("decoy", whenDecoy)
    .with("card", whenCardNote)
    .with("law", constant(specification.lawNote ?? ""))
    .exhaustive();
}
