import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { doorText } from "./rules";
import { fill, listOf } from "./text";
import type { Verdict } from "./verdict";
import type { Labels } from "./types";

/** Why a run failed, told by the concept behind it (a finite run never proves the endless list; the reason is general). */
export const whyText = (labels: Labels, v: Verdict, lists: Record<string, string>): string =>
  match(v)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "blank" }, () => labels.whyBlank)
    .with({ kind: "last" }, () => labels.whyLast)
    .with({ kind: "mute" }, () => labels.whyMute)
    .with({ kind: "hush" }, (x) => fill(labels.whyHush, { n: x.turn }))
    .with({ kind: "outside" }, (x) => fill(labels.whyOutside, { n: x.turn, x: doorText(x.door) }))
    .with({ kind: "repeat" }, (x) => fill(labels.whyRepeat, { n: x.turn, k: x.first, x: doorText(x.door) }))
    .with({ kind: "drain" }, (x) => fill(labels.whyDrain, { list: lists[x.list] ?? x.list, x: doorText(x.door) }))
    .with({ kind: "cycle" }, (x) => fill(labels.whyCycle, { list: listOf(labels, map(take(x.doors, 6), doorText)), x: doorText(x.door) }))
    .with({ kind: "ended" }, (x) => fill(labels.whyEnded, { count: x.count, x: doorText(x.door) }))
    .with({ kind: "wing" }, (x) => fill(labels.whyWing, { x: doorText(x.door) }))
    .with({ kind: "behind" }, (x) => fill(labels.whyBehind, { x: doorText(x.door) }))
    .with({ kind: "skip" }, (x) => fill(labels.whySkip, { x: doorText(x.door), a: doorText(x.a), b: doorText(x.b), k: x.turn - 1 }))
    .exhaustive();

/** The turn (from 1) at which a run breaks the list, if the fault is at a turn. */
export const faultTurn = (v: Verdict) =>
  match(v)
    .with({ kind: "hush" }, { kind: "outside" }, { kind: "repeat" }, (x) => x.turn)
    .otherwise(() => null);

/** The invited door a run never reaches, if that is the fault. */
export const missedDoor = (v: Verdict) =>
  match(v)
    .with({ kind: "drain" }, { kind: "cycle" }, { kind: "ended" }, { kind: "wing" }, { kind: "behind" }, { kind: "skip" }, (x) => x.door)
    .otherwise(() => null);
