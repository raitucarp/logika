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

const ofTask = (task: TaskSpec) => ("of" in task ? task.of : undefined);

/** Lines on the papan for the task in hand. */
export const taskPrompt = (labels: Labels, task: TaskSpec | undefined, name: Name): string[] =>
  !task
    ? wrap(labels.tasksDone)
    : match(task)
        .with({ kind: "successors" }, () => wrap(fill(labels.taskSuccessors, { x: name(ofTask(task)) })))
        .with({ kind: "parent" }, () => wrap(fill(labels.taskParent, { x: name(ofTask(task)) })))
        .with({ kind: "below" }, () => wrap(fill(labels.taskBelow, { x: name(ofTask(task)) })))
        .with({ kind: "branches" }, () => wrap(labels.taskBranches))
        .with({ kind: "choose" }, ({ prompt }) => prompt)
        .exhaustive();

/** The toast that opens a task (a longer explanation than the papan has room for). */
export const taskIntro = (labels: Labels, task: TaskSpec, name: Name) =>
  match(task)
    .with({ kind: "successors" }, () => fill(labels.introSuccessors, { x: name(ofTask(task)) }))
    .with({ kind: "parent" }, () => fill(labels.introParent, { x: name(ofTask(task)) }))
    .with({ kind: "below" }, () => fill(labels.introBelow, { x: name(ofTask(task)) }))
    .with({ kind: "branches" }, () => labels.introBranches)
    .with({ kind: "choose" }, () => labels.introChoose)
    .exhaustive();

export const taskOk = (labels: Labels, task: TaskSpec, name: Name) =>
  match(task)
    .with({ kind: "successors" }, () => fill(labels.okSuccessors, { x: name(ofTask(task)) }))
    .with({ kind: "parent" }, () => fill(labels.okParent, { x: name(ofTask(task)) }))
    .with({ kind: "below" }, () => fill(labels.okBelow, { x: name(ofTask(task)) }))
    .otherwise(() => labels.okBranch);
