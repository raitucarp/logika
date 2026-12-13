import type * as THREE from "three";
import { includes, last, map, without } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst } from "../engine";
import { twigPath } from "./board";
import { branchMiss, selectMiss, type Miss } from "./rules";
import { kept, type Ctx, type Phase, type Target } from "./state";
import { taskIntro, taskOk, taskPrompt, type MissKey } from "./task-text";
import { fill, listOf, nameOf, wrap } from "./text";
import { branchesOf, type Tree } from "./tree";
import type { TaskSpec } from "./types";

/**
 * Lantern phase: Namboru's tasks on the grown tarombo. Hang lanterns on the
 * successors of a knot, on its one parent, on the whole line {y | y ≤ x},
 * or on every branch (a maximal chain) one string at a time; or answer a
 * question on the papan. A wrong lantern string costs a blessing.
 */
export function tasksPhase(ctx: Ctx, tasks: TaskSpec[], posOf: (id: string) => THREE.Vector3): Phase {
  const { labels, scene, state } = ctx;
  const board = scene.board;
  const st = kept(state, "tasks", () => ({ i: 0, picked: [] as string[], found: [] as string[][] }));
  const task = () => tasks[st.i];
  const tree = (): Tree => state.tree;
  const name = (id: string | undefined) => nameOf(tree(), id);
  const total = () => branchesOf(tree()).length;

  /** Every knot and twig of the current tarombo stands on the board (a fresh tree, or what pruning left). */
  const showTree = () => {
    const t = tree();
    t.ids.forEach((id) => board.knots.has(id) || board.addKnot(id, name(id), posOf(id)));
    t.ids.forEach((id) => {
      const p = t.parent[id];
      const key = `${p ?? "~"}>${id}`;
      if (!board.twigs.has(key)) board.addTwig(key, twigPath(p ? posOf(p) : null, posOf(id)));
    });
    board.twigs.forEach((tw) => tw.lock());
    st.found.forEach(tagBranch);
  };

  /** The number of a found branch hangs on the bud of its leaf. */
  function tagBranch(branch: string[], i: number) {
    const leaf = last(branch.filter((id) => !branch.some((o) => tree().parent[o] === id)));
    if (leaf) board.knots.get(leaf)?.setTag(String(i + 1));
  }

  const missText = (m: Miss) => fill(labels[m.why as MissKey], { x: name(m.x), y: name(m.y), z: name(m.z) });

  const next = () => {
    Object.assign(st, { i: st.i + 1, picked: [] });
    if (st.i >= tasks.length) return ctx.finish();
    ctx.toast(taskIntro(labels, task(), name), "info");
    ctx.changed();
  };

  const hang = () => {
    const t = task();
    if (!t || t.kind === "choose") return;
    if (st.picked.length === 0) return ctx.toast(labels.pickFirst, "info");
    const miss = t.kind === "branches" ? branchMiss(tree(), st.picked, st.found) : selectMiss(tree(), t, st.picked);
    if (miss) return ctx.penalize(missText(miss));
    st.picked.forEach((id) => burst(ctx.stage, scene.site.localToWorld(posOf(id).clone()), ctx.stage.palette.gold, 6));
    if (t.kind !== "branches") {
      ctx.toast(taskOk(labels, t, name), "good");
      return next();
    }
    st.found = [...st.found, [...st.picked]];
    tagBranch(st.picked, st.found.length - 1);
    st.picked = [];
    if (st.found.length < total()) {
      ctx.toast(fill(labels.okBranch, { n: st.found.length, total: total() }), "good");
      return ctx.changed();
    }
    ctx.toast(fill(labels.branchesDone, { n: total() }), "good");
    next();
  };

  const choose = (i: number) => {
    const t = task();
    if (!t || t.kind !== "choose" || !t.options[i]) return;
    if (i !== t.answer) return ctx.penalize(t.notes[i] ?? "");
    ctx.toast(t.notes[i] ?? "", "good");
    next();
  };

  const toggle = (id: string) => {
    const t = task();
    if (!t || t.kind === "choose") return ctx.toast(labels.chooseOnBoard, "info");
    st.picked = includes(st.picked, id) ? without(st.picked, id) : t.kind === "parent" ? [id] : [...st.picked, id];
    ctx.changed();
  };

  const button = (id: string) =>
    match(id)
      .with("hang", hang)
      .with("clear", () => {
        st.picked = [];
        ctx.changed();
      })
      .otherwise((b) => choose(Number(b.replace("opt", ""))));

  const buttons = () => {
    const t = task();
    if (!t) return [];
    if (t.kind === "choose") return map(t.options, (text, i) => ({ id: `opt${i}`, text: `${i + 1}. ${text}`, tone: "plain" as const }));
    return [
      { id: "hang", text: labels.btnHang },
      { id: "clear", text: labels.btnClear, tone: "plain" as const },
    ];
  };

  return {
    enter: () => {
      showTree();
      if (task()) ctx.toast(taskIntro(labels, task(), name), "info");
    },
    resume: showTree,
    tap: (t: Target | null) => {
      if (state.busy || state.done) return;
      match(t ?? {})
        .with({ button: P.string }, ({ button: b }) => button(b))
        .with({ knot: P.string }, ({ knot }) => toggle(knot))
        .otherwise(() => undefined);
    },
    note: (t) => (t.button?.startsWith("opt") ? null : t.button === "hang" ? labels.noteHang : null),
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
    sync: () => board.knots.forEach((k, id) => k.setLit(includes(st.picked, id))),
    ring: (t) => (t.knot ? { at: posOf(t.knot), size: 1 } : null),
  };
}
