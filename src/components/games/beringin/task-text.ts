import { match } from "ts-pattern";
import { fill, wrap } from "./text";
import type { Labels, TaskSpec } from "./types";

/** Wording of the lantern tasks: the papan prompt, the opening toast and the praise. */

export type MissKey =
  | "missSelf"
  | "missDeep"
  | "missUnder"
  | "missApart"
  | "missMore"
  | "missSelfParent"
  | "missFar"
  | "missOver"
  | "missNone"
  | "missReflexive"
  | "missGap"
  | "missChain"
  | "missMaximal"
  | "missAgain";

type Name = (id: string | undefined) => string;

const ofTask = (t: TaskSpec) => ("of" in t ? t.of : undefined);

/** Lines on the papan for the task in hand. */
export const taskPrompt = (labels: Labels, t: TaskSpec | undefined, name: Name): string[] =>
  !t
    ? wrap(labels.tasksDone)
    : match(t)
        .with({ kind: "successors" }, () => wrap(fill(labels.taskSuccessors, { x: name(ofTask(t)) })))
        .with({ kind: "parent" }, () => wrap(fill(labels.taskParent, { x: name(ofTask(t)) })))
        .with({ kind: "below" }, () => wrap(fill(labels.taskBelow, { x: name(ofTask(t)) })))
        .with({ kind: "branches" }, () => wrap(labels.taskBranches))
        .with({ kind: "choose" }, (c) => c.prompt)
        .exhaustive();

/** The toast that opens a task (a longer explanation than the papan has room for). */
export const taskIntro = (labels: Labels, t: TaskSpec, name: Name) =>
  match(t)
    .with({ kind: "successors" }, () => fill(labels.introSuccessors, { x: name(ofTask(t)) }))
    .with({ kind: "parent" }, () => fill(labels.introParent, { x: name(ofTask(t)) }))
    .with({ kind: "below" }, () => fill(labels.introBelow, { x: name(ofTask(t)) }))
    .with({ kind: "branches" }, () => labels.introBranches)
    .with({ kind: "choose" }, () => labels.introChoose)
    .exhaustive();

export const taskOk = (labels: Labels, t: TaskSpec, name: Name) =>
  match(t)
    .with({ kind: "successors" }, () => fill(labels.okSuccessors, { x: name(ofTask(t)) }))
    .with({ kind: "parent" }, () => fill(labels.okParent, { x: name(ofTask(t)) }))
    .with({ kind: "below" }, () => fill(labels.okBelow, { x: name(ofTask(t)) }))
    .otherwise(() => labels.okBranch);
