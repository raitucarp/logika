import { constant, map, take } from "lodash-es";
import { match } from "ts-pattern";
import { doorText } from "./rules";
import { fill, listOf } from "./text";
import type { Verdict } from "./verdict";
import type { Labels } from "./types";

interface WhenHushInput {
  turn: number;
}

interface WhenOutsideInput {
  turn: number;
  door: number;
}

interface WhenRepeatInput {
  turn: number;
  first: number;
  door: number;
}

interface WhenDrainInput {
  list: string;
  door: number;
}

interface WhenCycleInput {
  doors: number[];
  door: number;
}

interface WhenEndedInput {
  count: number;
  door: number;
}

interface WhenWingInput {
  door: number;
}

interface WhenSkipInput {
  door: number;
  first: number;
  second: number;
  turn: number;
}

/** Why a run failed, told by the concept behind it (a finite run never proves the endless list; the reason is general). */
export const whyText = (labels: Labels, verdict: Verdict, lists: Record<string, string>): string => {
  const whenHush = ({ turn }: WhenHushInput) => fill(labels.whyHush, { n: turn });
  const whenOutside = ({ turn, door }: WhenOutsideInput) => fill(labels.whyOutside, { n: turn, x: doorText(door) });
  const whenRepeat = ({ turn, first, door }: WhenRepeatInput) =>
    fill(labels.whyRepeat, { n: turn, k: first, x: doorText(door) });
  const whenDrain = ({ list, door }: WhenDrainInput) =>
    fill(labels.whyDrain, { list: lists[list] ?? list, x: doorText(door) });
  const whenCycle = ({ doors, door }: WhenCycleInput) =>
    fill(labels.whyCycle, { list: listOf(labels, map(take(doors, 6), doorText)), x: doorText(door) });
  const whenEnded = ({ count, door }: WhenEndedInput) => fill(labels.whyEnded, { count, x: doorText(door) });
  const whenWing = ({ door }: WhenWingInput) => fill(labels.whyWing, { x: doorText(door) });
  const whenBehind = ({ door }: WhenWingInput) => fill(labels.whyBehind, { x: doorText(door) });
  const whenSkip = ({ door, first, second, turn }: WhenSkipInput) =>
    fill(labels.whySkip, { x: doorText(door), a: doorText(first), b: doorText(second), k: turn - 1 });
  return match(verdict)
    .with({ kind: "ok" }, constant(""))
    .with({ kind: "blank" }, constant(labels.whyBlank))
    .with({ kind: "last" }, constant(labels.whyLast))
    .with({ kind: "mute" }, constant(labels.whyMute))
    .with({ kind: "hush" }, whenHush)
    .with({ kind: "outside" }, whenOutside)
    .with({ kind: "repeat" }, whenRepeat)
    .with({ kind: "drain" }, whenDrain)
    .with({ kind: "cycle" }, whenCycle)
    .with({ kind: "ended" }, whenEnded)
    .with({ kind: "wing" }, whenWing)
    .with({ kind: "behind" }, whenBehind)
    .with({ kind: "skip" }, whenSkip)
    .exhaustive();
};

const whenHushOrOutsideOrRepeat = ({ turn }: WhenHushInput) => turn;

/** The turn (from 1) at which a run breaks the list, if the fault is at a turn. */
export const faultTurn = (verdict: Verdict) =>
  match(verdict)
    .with({ kind: "hush" }, { kind: "outside" }, { kind: "repeat" }, whenHushOrOutsideOrRepeat)
    .otherwise(constant(null));

const whenDrainOrCycleOrEnded = ({ door }: WhenWingInput) => door;

/** The invited door a run never reaches, if that is the fault. */
export const missedDoor = (verdict: Verdict) =>
  match(verdict)
    .with(
      { kind: "drain" },
      { kind: "cycle" },
      { kind: "ended" },
      { kind: "wing" },
      { kind: "behind" },
      { kind: "skip" },
      whenDrainOrCycleOrEnded
    )
    .otherwise(constant(null));
