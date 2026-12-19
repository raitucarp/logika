import type * as THREE from "three";
import { includes, last, map, without } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst } from "../engine";
import { twigPath } from "./board";
import { branchMiss, selectMiss, type Miss } from "./rules";
import { kept, type Ctx, type Phase, type Target } from "./state";
import { taskIntro, taskOk, taskPrompt } from "./task-text";
import { fill, listOf, nameOf, wrap } from "./text";
import { branchesOf, type Tree } from "./tree";
import type { TaskSpec } from "./types";

/**
 * Lantern phase: Namboru's tasks on the grown tarombo. Hang lanterns on the
 * successors of a knot, on its one parent, on the whole line {y | y ≤ x},
 * or on every branch (a maximal chain) one string at a time; or answer a
 * question on the papan. A wrong lantern string costs a blessing.
 */
export function tasksPhase(context: Ctx, tasks: TaskSpec[], posOf: (id: string) => THREE.Vector3): Phase {
  const { labels, scene, state, finish, toast, changed, penalize, stage } = context;
  const { board } = scene;
  const st = kept<{ i: number; picked: string[]; found: string[][] }>(state, "tasks", () => ({ i: 0, picked: [], found: [] }));
  const task = () => tasks[st.i];
  const tree = (): Tree => state.tree;
  const name = (id: string | undefined) => nameOf(tree(), id);
  const total = () => branchesOf(tree()).length;

  /** Every knot and twig of the current tarombo stands on the board (a fresh tree, or what pruning left). */
  const showTree = () => {
    const currentTree = tree();
    currentTree.ids.forEach((id) => board.knots.has(id) || board.addKnot(id, name(id), posOf(id)));
    currentTree.ids.forEach((id) => {
      const p = currentTree.parent[id];
      const key = `${p ?? "~"}>${id}`;
      if (!board.twigs.has(key)) board.addTwig(key, twigPath(p ? posOf(p) : null, posOf(id)));
    });
    board.twigs.forEach(({ lock }) => lock());
    st.found.forEach(tagBranch);
  };

  /** The number of a found branch hangs on the bud of its leaf. */
  function tagBranch(branch: string[], index: number) {
    const leaf = last(branch.filter((id) => !branch.some((o) => tree().parent[o] === id)));
    if (leaf) board.knots.get(leaf)?.setTag(String(index + 1));
  }

  const missText = ({ why, x, y, z }: Miss) => fill(labels[why], { x: name(x), y: name(y), z: name(z) });

  const next = () => {
    Object.assign(st, { i: st.i + 1, picked: [] });
    if (st.i >= tasks.length) return finish();
    toast(taskIntro(labels, task(), name), "info");
    changed();
  };

  const hang = () => {
    const taskSpec = task();
    if (!taskSpec || taskSpec.kind === "choose") return;
    if (st.picked.length === 0) return toast(labels.pickFirst, "info");
    const miss = taskSpec.kind === "branches" ? branchMiss(tree(), st.picked, st.found) : selectMiss(tree(), taskSpec, st.picked);
    if (miss) return penalize(missText(miss));
    st.picked.forEach((id) => burst(stage, scene.site.localToWorld(posOf(id).clone()), stage.palette.gold, 6));
    if (taskSpec.kind !== "branches") {
      toast(taskOk(labels, taskSpec, name), "good");
      return next();
    }
    st.found = [...st.found, [...st.picked]];
    tagBranch(st.picked, st.found.length - 1);
    st.picked = [];
    if (st.found.length < total()) {
      toast(fill(labels.okBranch, { n: st.found.length, total: total() }), "good");
      return changed();
    }
    toast(fill(labels.branchesDone, { n: total() }), "good");
    next();
  };

  const choose = (index: number) => {
    const taskSpec = task();
    if (!taskSpec || taskSpec.kind !== "choose" || !taskSpec.options[index]) return;
    if (index !== taskSpec.answer) return penalize(taskSpec.notes[index] ?? "");
    toast(taskSpec.notes[index] ?? "", "good");
    next();
  };

  const toggle = (id: string) => {
    const taskSpec = task();
    if (!taskSpec || taskSpec.kind === "choose") return toast(labels.chooseOnBoard, "info");
    st.picked = match(st)
      .when(() => includes(st.picked, id), () => without(st.picked, id))
      .when(() => taskSpec.kind === "parent", () => [id])
      .otherwise(() => [...st.picked, id]);
    changed();
  };

  const button = (id: string) =>
    match(id)
      .with("hang", hang)
      .with("clear", () => {
        st.picked = [];
        changed();
      })
      .otherwise((b) => choose(Number(b.replace("opt", ""))));

  const buttons = () => {
    const taskSpec = task();
    if (!taskSpec) return [];
    if (taskSpec.kind === "choose") return map(taskSpec.options, (text, index) => ({ id: `opt${index}`, text: `${index + 1}. ${text}`, tone: "plain" as const }));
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
      match(target ?? {})
        .with({ button: P.string }, ({ button: b }) => button(b))
        .with({ knot: P.string }, ({ knot }) => toggle(knot))
        .otherwise(() => undefined);
    },
    note: ({ button }) => (button === "hang" ? labels.noteHang : null),
    key: (k) =>
      match(k)
        .with("Enter", () => (hang(), true))
        .with("Escape", "Backspace", () => (button("clear"), true))
        .when((x) => /^[1-3]$/.test(x) && task()?.kind === "choose", (x) => (choose(Number(x) - 1), true))
        .otherwise(() => false),
    hud: () => [
      { label: labels.hudTask, value: `${Math.min(st.i + 1, tasks.length)}/${tasks.length}` },
      ...(task()?.kind === "branches" ? [{ label: labels.hudBranches, value: `${st.found.length}/${total()}` }] : []),
      { label: labels.hudLanterns, value: String(st.picked.length), tone: st.picked.length ? ("good" as const) : ("default" as const) },
    ],
    panel: () => ({
      title: fill(labels.panelTasks, { i: Math.min(st.i + 1, tasks.length), n: tasks.length }),
      lines: [...taskPrompt(labels, task(), name), ...(st.picked.length ? wrap(fill(labels.litList, { list: listOf(tree(), st.picked, labels.listJoin) })) : [])],
      buttons: buttons(),
    }),
    sync: () => board.knots.forEach(({ setLit }, id) => setLit(includes(st.picked, id))),
    ring: ({ knot }) => (knot ? { at: posOf(knot), size: 1 } : null),
  };
}
