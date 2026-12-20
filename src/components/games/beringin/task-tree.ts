import { last } from "lodash-es";
import { twigPath } from "./board-paths";
import { type Context } from "./state";
import { type Tree } from "./tree";
import type { TwigView } from "./twigs";
import type { PositionOfFunction } from "./branch-tasks";
import { type TaskProgress } from "./branch-tasks";

const lockTwig = ({ lock }: TwigView) => lock();

export interface TaskTreeContext {
  tree: () => Tree;
  board: Context["scene"]["board"];
  name: (id: string | undefined) => string;
  positionOf: PositionOfFunction;
  otherState: TaskProgress;
}

export const createTaskTree = ({ tree, board, name, positionOf, otherState }: TaskTreeContext) => {
  /** Every knot and twig of the current tarombo stands on the board (a fresh tree, or what pruning left). */
  const showTree = () => {
    const currentTree = tree();
    const addMissingKnot = (id: string) => board.knots.has(id) || board.addKnot(id, name(id), positionOf(id));
    currentTree.ids.forEach(addMissingKnot);
    const addMissingTwig = (id: string) => {
      const parentId = currentTree.parent[id];
      const key = `${parentId ?? "~"}>${id}`;
      if (!board.twigs.has(key)) board.addTwig(key, twigPath(parentId ? positionOf(parentId) : null, positionOf(id)));
    };
    currentTree.ids.forEach(addMissingTwig);
    board.twigs.forEach(lockTwig);
    otherState.found.forEach(tagBranch);
  };

  /** The number of a found branch hangs on the bud of its leaf. */
  function tagBranch(branch: string[], index: number) {
    const isBranchLeaf = (id: string) => {
      const isChildOfKnot = (otherId: string) => tree().parent[otherId] === id;
      return !branch.some(isChildOfKnot);
    };
    const leaf = last(branch.filter(isBranchLeaf));
    if (leaf) board.knots.get(leaf)?.setTag(String(index + 1));
  }

  return { showTree, tagBranch };
};
