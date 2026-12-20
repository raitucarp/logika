import { match } from "ts-pattern";
import { fill, wrap } from "./text";
import type { Labels, TaskSpecification } from "./types";
import { constant } from "lodash-es";

interface WhenChooseInput {
  prompt: string[];
}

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

const ofTask = (task: TaskSpecification) => ("of" in task ? task.of : undefined);

const whenChoose = ({ prompt }: WhenChooseInput) => prompt;

/** Lines on the papan for the task in hand. */
export const taskPrompt = (labels: Labels, task: TaskSpecification | undefined, name: Name): string[] => {
  if (!task) return wrap(labels.tasksDone);
  const promptSuccessors = () => wrap(fill(labels.taskSuccessors, { x: name(ofTask(task)) }));
  const promptParent = () => wrap(fill(labels.taskParent, { x: name(ofTask(task)) }));
  const promptBelow = () => wrap(fill(labels.taskBelow, { x: name(ofTask(task)) }));
  const whenBranches = () => wrap(labels.taskBranches);
  return match(task)
    .with({ kind: "successors" }, promptSuccessors)
    .with({ kind: "parent" }, promptParent)
    .with({ kind: "below" }, promptBelow)
    .with({ kind: "branches" }, whenBranches)
    .with({ kind: "choose" }, whenChoose)
    .exhaustive();
};

/** The toast that opens a task (a longer explanation than the papan has room for). */
export const taskIntro = (labels: Labels, task: TaskSpecification, name: Name) => {
  const introduceSuccessors = () => fill(labels.introSuccessors, { x: name(ofTask(task)) });
  const introduceParent = () => fill(labels.introParent, { x: name(ofTask(task)) });
  const introduceBelow = () => fill(labels.introBelow, { x: name(ofTask(task)) });
  return match(task)
    .with({ kind: "successors" }, introduceSuccessors)
    .with({ kind: "parent" }, introduceParent)
    .with({ kind: "below" }, introduceBelow)
    .with({ kind: "branches" }, constant(labels.introBranches))
    .with({ kind: "choose" }, constant(labels.introChoose))
    .exhaustive();
};

export const taskOk = (labels: Labels, task: TaskSpecification, name: Name) => {
  const praiseSuccessors = () => fill(labels.okSuccessors, { x: name(ofTask(task)) });
  const praiseParent = () => fill(labels.okParent, { x: name(ofTask(task)) });
  const praiseBelow = () => fill(labels.okBelow, { x: name(ofTask(task)) });
  return match(task)
    .with({ kind: "successors" }, praiseSuccessors)
    .with({ kind: "parent" }, praiseParent)
    .with({ kind: "below" }, praiseBelow)
    .otherwise(constant(labels.okBranch));
};
