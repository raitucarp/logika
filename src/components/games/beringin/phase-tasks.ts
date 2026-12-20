import { constant, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { kept, type Context, type Phase, type Target } from "./state";
import { taskIntro, taskPrompt } from "./task-text";
import { fill, listOf, nameOf, wrap } from "./text";
import { branchesOf, type Tree } from "./tree";
import type { TaskSpecification } from "./types";
import type { KnotView } from "./knots";
import type { PositionOfFunction } from "./branch-tasks";
import { createBranchTasks, type TaskProgress } from "./branch-tasks";
import { createTaskTree } from "./task-tree";

interface WhenWithButtonInput {
  button: string;
}

interface WhenWithKnotInput {
  knot: string;
}

const createInitialTasks = () => ({ taskIndex: 0, picked: [], found: [] });
const createOptionButton = (text: string, index: number) => ({
  id: `opt${index}`,
  text: `${index + 1}. ${text}`,
  tone: "plain" as const,
});

/**
 * Lantern phase: Namboru's tasks on the grown tarombo. Hang lanterns on the
 * successors of a knot, on its one parent, on the whole line {y | y ≤ x},
 * or on every branch (a maximal chain) one string at a time; or answer a
 * question on the papan. A wrong lantern string costs a blessing.
 */
export function tasksPhase(context: Context, tasks: TaskSpecification[], positionOf: PositionOfFunction): Phase {
  const { labels, scene, state, finish, toast, changed, penalize, stage } = context;
  const { board } = scene;
  const otherState = kept<TaskProgress>(state, "tasks", createInitialTasks);
  const task = () => tasks[otherState.taskIndex];
  const tree = (): Tree => state.tree;
  const name = (id: string | undefined) => nameOf(tree(), id);
  const total = () => branchesOf(tree()).length;
  const { showTree, tagBranch } = createTaskTree({ tree, board, name, positionOf, otherState });
  const { hang, choose, toggle } = createBranchTasks({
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
  });

  const button = (id: string) => {
    const whenClear = () => {
      otherState.picked = [];
      changed();
    };
    const otherwiseChooseOption = (optionId: string) => choose(Number(optionId.replace("opt", "")));
    return match(id).with("hang", hang).with("clear", whenClear).otherwise(otherwiseChooseOption);
  };

  const buttons = () => {
    const taskSpecification = task();
    if (!taskSpecification) return [];
    if (taskSpecification.kind === "choose") return map(taskSpecification.options, createOptionButton);
    return [
      { id: "hang", text: labels.btnHang },
      { id: "clear", text: labels.btnClear, tone: "plain" as const },
    ];
  };

  return {
    enter: () => {
      showTree();
      if (task()) toast(taskIntro(labels, task(), name), "info");
    },
    resume: showTree,
    tap: (target: Target | null) => {
      if (state.isBusy || state.isDone) return;
      const whenWithButton = ({ button: buttonId }: WhenWithButtonInput) => button(buttonId);
      const whenWithKnot = ({ knot }: WhenWithKnotInput) => toggle(knot);
      match(target ?? {})
        .with({ button: P.string }, whenWithButton)
        .with({ knot: P.string }, whenWithKnot)
        .otherwise(constant(undefined));
    },
    note: ({ button }) => (button === "hang" ? labels.noteHang : null),
    key: (pressedKey) => {
      const whenEnter = () => (hang(), true);
      const whenEscapeOrBackspace = () => (button("clear"), true);
      const isOptionDigit = (x: string) => /^[1-3]$/.test(x) && task()?.kind === "choose";
      const whenOptionDigit = (x: string) => (choose(Number(x) - 1), true);
      return match(pressedKey)
        .with("Enter", whenEnter)
        .with("Escape", "Backspace", whenEscapeOrBackspace)
        .when(isOptionDigit, whenOptionDigit)
        .otherwise(constant(false));
    },
    hud: () => [
      { label: labels.hudTask, value: `${Math.min(otherState.taskIndex + 1, tasks.length)}/${tasks.length}` },
      ...(task()?.kind === "branches"
        ? [{ label: labels.hudBranches, value: `${otherState.found.length}/${total()}` }]
        : []),
      {
        label: labels.hudLanterns,
        value: String(otherState.picked.length),
        tone: otherState.picked.length ? ("good" as const) : ("default" as const),
      },
    ],
    panel: () => ({
      title: fill(labels.panelTasks, { i: Math.min(otherState.taskIndex + 1, tasks.length), n: tasks.length }),
      lines: [
        ...taskPrompt(labels, task(), name),
        ...(otherState.picked.length
          ? wrap(fill(labels.litList, { list: listOf(tree(), otherState.picked, labels.listJoin) }))
          : []),
      ],
      buttons: buttons(),
    }),
    synchronize: () => {
      const setLitKnot = ({ setLit }: KnotView, id: string) => setLit(includes(otherState.picked, id));
      return board.knots.forEach(setLitKnot);
    },
    ring: ({ knot }) => (knot ? { at: positionOf(knot), size: 1 } : null),
  };
}
