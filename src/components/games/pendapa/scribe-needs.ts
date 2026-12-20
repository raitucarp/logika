import { map, some, uniq } from "lodash-es";
import { makeTrayToken } from "./tokens";
import { type Coding, type Specification, type TaskKind } from "./types";
import type { TaskSpecification } from "./types";

export type TrayToken = ReturnType<typeof makeTrayToken>;

/**
 * Builds the diorama of one level (only the stations its tasks use) and returns the handles the session animates.
 * `relayout` switches between the wide band and the stacked portrait rows; `spots` always holds the current places.
 */
export const kindsOf = ({ tasks }: Specification): TaskKind[] => uniq(map(tasks, "kind"));

export const needsScribe = ({ archives, tasks }: Specification, coding: Coding) => {
  const usesScribe = (task: TaskSpecification) =>
    (task.kind === "pack" && task.to === coding) || (task.kind === "unpack" && task.from === coding);
  return !!archives[coding] || some(tasks, usesScribe);
};
