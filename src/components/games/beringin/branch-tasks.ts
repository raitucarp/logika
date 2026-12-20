import type * as THREE from "three";
import { constant, includes, without } from "lodash-es";
import { match } from "ts-pattern";
import { burst } from "../engine";
import { branchMiss, selectMiss, type Miss } from "./rules";
import type { Context } from "./state";
import { taskIntro, taskOk } from "./task-text";
import { fill } from "./text";
import { type Tree } from "./tree";
import type { TaskSpecification } from "./types";

export type PositionOfFunction = (id: string) => THREE.Vector3;

/** How far the player is in the tasks. */
export interface TaskProgress {
  taskIndex: number;
  picked: string[];
  found: string[][];
}

export interface BranchTasksContext {
  labels: Context["labels"];
  name: (id: string | undefined) => string;
  otherState: TaskProgress;
  tasks: TaskSpecification[];
  finish: Context["finish"];
  toast: Context["toast"];
  task: () => TaskSpecification;
  changed: Context["changed"];
  tree: () => Tree;
  penalize: Context["penalize"];
  stage: Context["stage"];
  scene: Context["scene"];
  positionOf: PositionOfFunction;
  tagBranch: (branch: string[], index: number) => void;
  total: () => number;
}

export const createBranchTasks = ({
  labels,
  name,
  otherState,
  tasks,
  finish,
  toast,
  task,
  changed,
  tree,
  penalize,
  stage,
  scene,
  positionOf,
  tagBranch,
  total,
}: BranchTasksContext) => {
  const missText = ({ why, x, y, z }: Miss) => fill(labels[why], { x: name(x), y: name(y), z: name(z) });

  const next = () => {
    Object.assign(otherState, { taskIndex: otherState.taskIndex + 1, picked: [] });
    if (otherState.taskIndex >= tasks.length) return finish();
    toast(taskIntro(labels, task(), name), "info");
    changed();
  };

  const hang = () => {
    const taskSpecification = task();
    if (!taskSpecification || taskSpecification.kind === "choose") return;
    if (otherState.picked.length === 0) return toast(labels.pickFirst, "info");
    const miss =
      taskSpecification.kind === "branches"
        ? branchMiss(tree(), otherState.picked, otherState.found)
        : selectMiss(tree(), taskSpecification, otherState.picked);
    if (miss) return penalize(missText(miss));
    const burstAtPickedKnot = (id: string) =>
      burst(stage, scene.site.localToWorld(positionOf(id).clone()), stage.palette.gold, 6);
    otherState.picked.forEach(burstAtPickedKnot);
    if (taskSpecification.kind !== "branches") {
      toast(taskOk(labels, taskSpecification, name), "good");
      return next();
    }
    otherState.found = [...otherState.found, [...otherState.picked]];
    tagBranch(otherState.picked, otherState.found.length - 1);
    otherState.picked = [];
    if (otherState.found.length < total()) {
      toast(fill(labels.okBranch, { n: otherState.found.length, total: total() }), "good");
      return changed();
    }
    toast(fill(labels.branchesDone, { n: total() }), "good");
    next();
  };

  const choose = (index: number) => {
    const taskSpecification = task();
    if (!taskSpecification || taskSpecification.kind !== "choose" || !taskSpecification.options[index]) return;
    if (index !== taskSpecification.answer) return penalize(taskSpecification.notes[index] ?? "");
    toast(taskSpecification.notes[index] ?? "", "good");
    next();
  };

  const toggle = (id: string) => {
    const taskSpecification = task();
    if (!taskSpecification || taskSpecification.kind === "choose") return toast(labels.chooseOnBoard, "info");
    const isInPicked = () => includes(otherState.picked, id);
    const whenInPicked = () => without(otherState.picked, id);
    const whenParent = () => [id];
    const otherwiseAddPick = () => [...otherState.picked, id];
    otherState.picked = match(otherState)
      .when(isInPicked, whenInPicked)
      .when(constant(taskSpecification.kind === "parent"), whenParent)
      .otherwise(otherwiseAddPick);
    changed();
  };

  return { hang, choose, toggle };
};
