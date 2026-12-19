import { join, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmAnswersCopy, EnmRuleId, EnmTargetId } from "@/data/schema/enumeration-lab";
import { SEARCH } from "./enm-check-math";
import { fillSlots, inTarget, positionOf, turnsOf } from "./enm-math";

export type DoorTone = "called" | "stray" | "missed" | "idle";
export type BadgeTone = "called" | "stray" | "late" | "unknown" | "none";

export interface DoorView {
  readonly x: number;
  readonly tone: DoorTone;
  readonly badge: { text: string; tone: BadgeTone };
}

/** How one door of the gallery looks under a calling order: lit with its turn(s), skipped, or waiting forever. */
export function doorView(rule: EnmRuleId, target: EnmTargetId, x: number, copy: EnmAnswersCopy): DoorView {
  const isMemberCell = inTarget(target, x);
  const at = positionOf(rule, x);
  const turns = take(turnsOf(rule, x, SEARCH), 3);
  return match(at)
    .with({ kind: "found" }, ({ n }) => ({
      x,
      tone: isMemberCell ? ("called" as const) : ("stray" as const),
      badge: { text: fillSlots(copy.turnBadge, { n: turns.length ? join(turns, ",") : n }), tone: isMemberCell ? ("called" as const) : ("stray" as const) },
    }))
    .with({ kind: "late" }, ({ k }) => ({ x, tone: isMemberCell ? ("missed" as const) : ("idle" as const), badge: { text: fillSlots(copy.lateBadge, { k }), tone: "late" as const } }))
    .with({ kind: "noFirst" }, () => ({ x, tone: isMemberCell ? ("missed" as const) : ("idle" as const), badge: { text: copy.unknownBadge, tone: "unknown" as const } }))
    .with({ kind: "missing" }, () => ({ x, tone: isMemberCell ? ("missed" as const) : ("idle" as const), badge: { text: "", tone: "none" as const } }))
    .exhaustive();
}

export type AnswerTone = "found" | "bad";

/** The sentence answering "at which turn is the family behind door x called?", plus a remark if x is not in A. */
export function answerFor(rule: EnmRuleId, target: EnmTargetId, x: number, copy: EnmAnswersCopy) {
  const at = positionOf(rule, x);
  const line = match(at)
    .with({ kind: "found" }, ({ n }) => fillSlots(copy.found, { x, n }))
    .with({ kind: "late" }, ({ k }) => fillSlots(copy.late, { x, k }))
    .with({ kind: "noFirst" }, () => fillSlots(copy.noFirst, { x }))
    .with({ kind: "missing" }, () => fillSlots(copy.missing, { x }))
    .exhaustive();
  const isMemberCell = inTarget(target, x);
  const text = isMemberCell ? line : `${line} ${fillSlots(copy.outside, { x })}`;
  const tone: AnswerTone = at.kind === "found" && isMemberCell ? "found" : "bad";
  return { text, tone };
}

/** Every door of the strip, left wing to right wing. */
export const doorViews = (rule: EnmRuleId, target: EnmTargetId, xs: number[], copy: EnmAnswersCopy) =>
  map(xs, (x) => doorView(rule, target, x, copy));
