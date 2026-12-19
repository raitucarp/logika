import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { doorText } from "./rules";
import { fill, listOf } from "./text";
import type { Verdict } from "./verdict";
import type { Labels } from "./types";

/** Why a run failed, told by the concept behind it (a finite run never proves the endless list; the reason is general). */
export const whyText = (labels: Labels, verdict: Verdict, lists: Record<string, string>): string =>
  match(verdict)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "blank" }, () => labels.whyBlank)
    .with({ kind: "last" }, () => labels.whyLast)
    .with({ kind: "mute" }, () => labels.whyMute)
    .with({ kind: "hush" }, ({ turn }) => fill(labels.whyHush, { n: turn }))
    .with({ kind: "outside" }, ({ turn, door }) => fill(labels.whyOutside, { n: turn, x: doorText(door) }))
    .with({ kind: "repeat" }, ({ turn, first, door }) => fill(labels.whyRepeat, { n: turn, k: first, x: doorText(door) }))
    .with({ kind: "drain" }, ({ list, door }) => fill(labels.whyDrain, { list: lists[list] ?? list, x: doorText(door) }))
    .with({ kind: "cycle" }, ({ doors, door }) => fill(labels.whyCycle, { list: listOf(labels, map(take(doors, 6), doorText)), x: doorText(door) }))
    .with({ kind: "ended" }, ({ count, door }) => fill(labels.whyEnded, { count, x: doorText(door) }))
    .with({ kind: "wing" }, ({ door }) => fill(labels.whyWing, { x: doorText(door) }))
    .with({ kind: "behind" }, ({ door }) => fill(labels.whyBehind, { x: doorText(door) }))
    .with({ kind: "skip" }, ({ door, a, b, turn }) => fill(labels.whySkip, { x: doorText(door), a: doorText(a), b: doorText(b), k: turn - 1 }))
    .exhaustive();

/** The turn (from 1) at which a run breaks the list, if the fault is at a turn. */
export const faultTurn = (verdict: Verdict) =>
  match(verdict)
    .with({ kind: "hush" }, { kind: "outside" }, { kind: "repeat" }, ({ turn }) => turn)
    .otherwise(() => null);

/** The invited door a run never reaches, if that is the fault. */
export const missedDoor = (verdict: Verdict) =>
  match(verdict)
    .with({ kind: "drain" }, { kind: "cycle" }, { kind: "ended" }, { kind: "wing" }, { kind: "behind" }, { kind: "skip" }, ({ door }) => door)
    .otherwise(() => null);
