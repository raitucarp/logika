import { join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { EnumerationAnswersCopy, EnumerationRuleId, EnumerationTargetId } from "@/data/schema/enumeration-lab";
import { SEARCH } from "./enumeration-check-math";
import { fillSlots, inTarget, positionOf, turnsOf } from "./enumeration-math";

interface WhenDoorFoundInput {
  turn: number;
}

interface WhenDoorLateInput {
  lateRank: number;
}

export type DoorTone = "called" | "stray" | "missed" | "idle";
export type BadgeTone = "called" | "stray" | "late" | "unknown" | "none";

export interface DoorView {
  readonly x: number;
  readonly tone: DoorTone;
  readonly badge: { text: string; tone: BadgeTone };
}

/** How one door of the gallery looks under a calling order: lit with its turn(s), skipped, or waiting forever. */
export function doorView(
  rule: EnumerationRuleId,
  target: EnumerationTargetId,
  x: number,
  copy: EnumerationAnswersCopy
): DoorView {
  const isMemberCell = inTarget(target, x);
  const at = positionOf(rule, x);
  const turns = take(turnsOf(rule, x, SEARCH), 3);
  const whenDoorFound = ({ turn }: WhenDoorFoundInput) => ({
    x,
    tone: isMemberCell ? ("called" as const) : ("stray" as const),
    badge: {
      text: fillSlots(copy.turnBadge, { n: turns.length ? join(turns, ",") : turn }),
      tone: isMemberCell ? ("called" as const) : ("stray" as const),
    },
  });
  const whenDoorLate = ({ lateRank }: WhenDoorLateInput) => ({
    x,
    tone: isMemberCell ? ("missed" as const) : ("idle" as const),
    badge: { text: fillSlots(copy.lateBadge, { k: lateRank }), tone: "late" as const },
  });
  const whenDoorWithoutFirst = () => ({
    x,
    tone: isMemberCell ? ("missed" as const) : ("idle" as const),
    badge: { text: copy.unknownBadge, tone: "unknown" as const },
  });
  const whenDoorMissing = () => ({
    x,
    tone: isMemberCell ? ("missed" as const) : ("idle" as const),
    badge: { text: "", tone: "none" as const },
  });
  return match(at)
    .with({ kind: "found" }, whenDoorFound)
    .with({ kind: "late" }, whenDoorLate)
    .with({ kind: "noFirst" }, whenDoorWithoutFirst)
    .with({ kind: "missing" }, whenDoorMissing)
    .exhaustive();
}

export type AnswerTone = "found" | "bad";

/** The sentence answering "at which turn is the family behind door x called?", plus a remark if x is not in A. */
export function answerFor(
  rule: EnumerationRuleId,
  target: EnumerationTargetId,
  x: number,
  copy: EnumerationAnswersCopy
) {
  const at = positionOf(rule, x);
  const whenTurnFound = ({ turn }: WhenDoorFoundInput) => fillSlots(copy.found, { x, n: turn });
  const whenTurnLate = ({ lateRank }: WhenDoorLateInput) => fillSlots(copy.late, { x, k: lateRank });
  const whenTurnWithoutFirst = () => fillSlots(copy.noFirst, { x });
  const whenTurnMissing = () => fillSlots(copy.missing, { x });
  const line = match(at)
    .with({ kind: "found" }, whenTurnFound)
    .with({ kind: "late" }, whenTurnLate)
    .with({ kind: "noFirst" }, whenTurnWithoutFirst)
    .with({ kind: "missing" }, whenTurnMissing)
    .exhaustive();
  const isMemberCell = inTarget(target, x);
  const text = isMemberCell ? line : `${line} ${fillSlots(copy.outside, { x })}`;
  const tone: AnswerTone = at.kind === "found" && isMemberCell ? "found" : "bad";
  return { text, tone };
}

/** Every door of the strip, left wing to right wing. */
export const doorViews = (
  rule: EnumerationRuleId,
  target: EnumerationTargetId,
  xValues: number[],
  copy: EnumerationAnswersCopy
) => {
  const createDoorView = (x: number) => doorView(rule, target, x, copy);
  return map(xValues, createDoorView);
};
