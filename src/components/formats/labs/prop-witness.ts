import { every, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type {
  PropertiesArrow,
  PropertiesBadgeCopy,
  PropertiesTarget,
  RelationPropertyId,
} from "@/data/schema/properties-lab";
import { holds, type Witness } from "./prop-relation-math";
import {
  WhenChainArrowsInput,
  WhenMissingLoopInput,
  WhenOneWayInput,
  witnessArrows,
  WitnessArrows,
} from "./prop-witness-arrows";

export const arrowIn = (list: PropertiesArrow[], x: string, y: string) => {
  const matchesArrow = ([first, second]: PropertiesArrow) => first === x && second === y;
  return list.some(matchesArrow);
};

const whenChainSlots = ({ x, y, z }: WhenChainArrowsInput) => ({ x, y, z });
const whenOneWayOrTwoWayOrGap = ({ x, y }: WhenOneWayInput) => ({ x, y });
const whenLoopOrMissingLoop = ({ x }: WhenMissingLoopInput) => ({ x });

/** The stalls named by a witness, for the `{{x}}` / `{{y}}` / `{{z}}` slots of a break note. */
export const witnessSlots = (witness: Witness | null): Record<string, string> =>
  witness === null
    ? {}
    : match(witness)
        .with({ kind: "chain" }, whenChainSlots)
        .with({ kind: "oneWay" }, { kind: "twoWay" }, { kind: "gap" }, whenOneWayOrTwoWayOrGap)
        .with({ kind: "loop" }, { kind: "missingLoop" }, whenLoopOrMissingLoop)
        .exhaustive();

export const fillSlots = (template: string, slots: Record<string, string>) => {
  const fillSlot = (_: string, key: string) => slots[key] ?? key;
  return template.replace(/\{\{([xyz])\}\}/g, fillSlot);
};

/** Verdict sentence of a badge: its "holds" note, or the break note filled with the witnessing stalls. */
export const verdictNote = ({ holdsNote, loopBreakNote, breakNote }: PropertiesBadgeCopy, witness: Witness | null) =>
  witness === null
    ? holdsNote
    : fillSlots(witness.kind === "loop" && loopBreakNote ? loopBreakNote : breakNote, witnessSlots(witness));

/** KaTeX listing of a relation, e.g. `R = \{ \langle a, b \rangle \}`. */
export const relationTex = (relation: PropertiesArrow[]) => {
  const writePairTex = ([first, second]: PropertiesArrow) => `\\langle ${first}, ${second} \\rangle`;
  return isEmpty(relation) ? "R = \\emptyset" : `R = \\{ ${join(map(relation, writePairTex), ", ")} \\}`;
};

export interface TargetCheck {
  readonly id: RelationPropertyId;
  /** True = the order asks for the badge, false = the order forbids it. */
  readonly isWanted: boolean;
  readonly isOk: boolean;
}

export const targetChecks = (
  { require, forbid }: PropertiesTarget,
  domain: string[],
  relation: PropertiesArrow[]
): TargetCheck[] => {
  const checkWantedBadge = (id: RelationPropertyId) => ({ id, isWanted: true, isOk: holds(id, domain, relation) });
  const checkForbiddenBadge = (id: RelationPropertyId) => ({ id, isWanted: false, isOk: !holds(id, domain, relation) });
  return [...map(require, checkWantedBadge), ...map(forbid, checkForbiddenBadge)];
};

export const targetMet = (checks: TargetCheck[]) => every(checks, "isOk");

/** What the graph is spotlighting: the arrows of one badge's verdict. */
export interface GraphFocus extends WitnessArrows {
  readonly isHolding: boolean;
}

export type ArrowTone = "idle" | "support" | "witness" | "dim";

const whenNoFocus = () => "idle" as const;
const whenHolding = () => "support" as const;

/** Colour role of a drawn arrow under the current spotlight. */
export const arrowTone = (focus: GraphFocus | null, x: string, y: string): ArrowTone => {
  const otherwiseWitnessOrFaded = ({ present }: GraphFocus) =>
    arrowIn(present, x, y) ? ("witness" as const) : ("dim" as const);
  return match(focus).with(null, whenNoFocus).with({ isHolding: true }, whenHolding).otherwise(otherwiseWitnessOrFaded);
};

export const focusFor = (witness: Witness | null): GraphFocus => ({
  ...witnessArrows(witness),
  isHolding: witness === null,
});
