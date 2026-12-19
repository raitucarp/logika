import { every, isEmpty, join, map, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, PropertiesBadgeCopy, PropertiesTarget, RelationPropertyId } from "@/data/schema/properties-lab";
import { holds, type Witness } from "./prop-relation-math";

/** Arrows that take part in a counter-example: those present, and those whose absence breaks the badge. */
export interface WitnessArrows {
  readonly present: PropertiesArrow[];
  readonly missing: PropertiesArrow[];
}

const sameArrow = (a: PropertiesArrow, b: PropertiesArrow) => a[0] === b[0] && a[1] === b[1];

export function witnessArrows(w: Witness | null): WitnessArrows {
  if (w === null) return { present: [], missing: [] };
  return match(w)
    .returnType<WitnessArrows>()
    .with({ kind: "missingLoop" }, ({ x }) => ({ present: [], missing: [[x, x]] }))
    .with({ kind: "loop" }, ({ x }) => ({ present: [[x, x]], missing: [] }))
    .with({ kind: "oneWay" }, ({ x, y }) => ({ present: [[x, y]], missing: [[y, x]] }))
    .with({ kind: "twoWay" }, ({ x, y }) => ({
      present: uniqWith<PropertiesArrow>([[x, y], [y, x]], sameArrow),
      missing: [],
    }))
    .with({ kind: "gap" }, ({ x, y }) => ({ present: [], missing: [[x, y], [y, x]] }))
    .with({ kind: "chain" }, ({ x, y, z }) => ({
      present: uniqWith<PropertiesArrow>([[x, y], [y, z]], sameArrow),
      missing: [[x, z]],
    }))
    .exhaustive();
}

export const arrowIn = (list: PropertiesArrow[], x: string, y: string) =>
  list.some(([a, b]) => a === x && b === y);

/** The stalls named by a witness, for the `{{x}}` / `{{y}}` / `{{z}}` slots of a break note. */
export const witnessSlots = (w: Witness | null): Record<string, string> =>
  w === null
    ? {}
    : match(w)
        .with({ kind: "chain" }, ({ x, y, z }) => ({ x, y, z }))
        .with({ kind: "oneWay" }, { kind: "twoWay" }, { kind: "gap" }, ({ x, y }) => ({ x, y }))
        .with({ kind: "loop" }, { kind: "missingLoop" }, ({ x }) => ({ x }))
        .exhaustive();

export const fillSlots = (template: string, slots: Record<string, string>) =>
  template.replace(/\{\{([xyz])\}\}/g, (_, key: string) => slots[key] ?? key);

/** Verdict sentence of a badge: its "holds" note, or the break note filled with the witnessing stalls. */
export const verdictNote = ({ holdsNote, loopBreakNote, breakNote }: PropertiesBadgeCopy, w: Witness | null) =>
  w === null
    ? holdsNote
    : fillSlots(w.kind === "loop" && loopBreakNote ? loopBreakNote : breakNote, witnessSlots(w));

/** KaTeX listing of a relation, e.g. `R = \{ \langle a, b \rangle \}`. */
export const relationTex = (rel: PropertiesArrow[]) =>
  isEmpty(rel)
    ? "R = \\emptyset"
    : `R = \\{ ${join(map(rel, ([a, b]) => `\\langle ${a}, ${b} \\rangle`), ", ")} \\}`;

export interface TargetCheck {
  readonly id: RelationPropertyId;
  /** True = the order asks for the badge, false = the order forbids it. */
  readonly isWanted: boolean;
  readonly isOk: boolean;
}

export const targetChecks = ({ require, forbid }: PropertiesTarget, domain: string[], rel: PropertiesArrow[]): TargetCheck[] => [
  ...map(require, (id) => ({ id, isWanted: true, isOk: holds(id, domain, rel) })),
  ...map(forbid, (id) => ({ id, isWanted: false, isOk: !holds(id, domain, rel) })),
];

export const targetMet = (checks: TargetCheck[]) => every(checks, "isOk");

/** What the graph is spotlighting: the arrows of one badge's verdict. */
export interface GraphFocus extends WitnessArrows {
  readonly isHolding: boolean;
}

export type ArrowTone = "idle" | "support" | "witness" | "dim";

/** Colour role of a drawn arrow under the current spotlight. */
export const arrowTone = (focus: GraphFocus | null, x: string, y: string): ArrowTone =>
  match(focus)
    .with(null, () => "idle" as const)
    .with({ isHolding: true }, () => "support" as const)
    .otherwise(({ present }) => (arrowIn(present, x, y) ? ("witness" as const) : ("dim" as const)));

export const focusFor = (w: Witness | null): GraphFocus => ({ ...witnessArrows(w), isHolding: w === null });
