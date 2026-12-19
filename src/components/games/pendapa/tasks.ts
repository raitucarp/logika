import { includes, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { EASE } from "../engine";
import { encode, normBox, type Box } from "./rules";
import type { Ctx, Outcome } from "./outcome";
import { boxText, codeText, fill, nameOf, promptOf, scribeName } from "./text";
import type { TaskKind, TaskSpec } from "./types";

/** Starting each task (what the mat, the order board and the floor show) and moving on to the next one. */

/** Inner sets onto baskets: the smaller set into the small basket, the other into the big one. */
const basketsOf = (box: Box): [string[], string[]] => {
  const [a, b] = sortBy(normBox(box), "length");
  return [a ?? [], b ?? []];
};

/** The box a task shows on the mat (packing shows what the player has packed). */
export const boxOf = (task: TaskSpec, small: string[], big: string[]): Box =>
  match(task)
    .with({ kind: "pack" }, () => normBox([small, big]))
    .with({ kind: "unpack" }, ({ from, pair }) => encode(from, pair))
    .with({ kind: "sort" }, ({ box }) => normBox(box))
    .otherwise(() => []);

export function createTasks(context: Ctx, out: Outcome) {
  const { hud, toast, win } = out;
  const { tween, spec, labels, scene, state, alive } = context;
  const current = () => spec.tasks[state.task];

  const readingText = () => {
    const [a, b] = map([0, 1], (index) => (state.reading[index] ? nameOf(spec, state.reading[index]) : labels.blank));
    return fill(labels.reading, { a, b });
  };

  const hintOf = (taskKind: TaskKind) =>
    match(taskKind)
      .with("pack", () => labels.hintPack)
      .with("unpack", () => labels.hintUnpack)
      .with("sort", () => labels.hintSort)
      .with("judge", () => labels.hintJudge)
      .with("argue", () => labels.hintArgue)
      .exhaustive();

  /** Brings the diorama in step with the state: mat, held token, tiles, hover marker. */
  const refresh = () => {
    const task = current();
    if (task && (task.kind === "pack" || task.kind === "unpack" || task.kind === "sort")) {
      const box = boxOf(task, state.small, state.big);
      const [small, big] = task.kind === "pack" ? [state.small, state.big] : basketsOf(box);
      const tag = match(task)
        .with({ kind: "unpack" }, ({ from }) => `${fill(labels.tagFrom, { scribe: scribeName(from, labels) })} · ${readingText()}`)
        .with({ kind: "sort" }, () => labels.tagNone)
        .otherwise(() => null);
      scene.crate.show(small, big, boxText(spec, box, labels), tag);
    } else scene.crate.hide();
    const isArguing = task?.kind === "argue";
    const isHandsOn = task?.kind === "pack" || task?.kind === "unpack";
    scene.tiles.forEach(({ group }) => (group.visible = isArguing));
    scene.tray.forEach(({ group }) => (group.visible = isHandsOn));
    const held = scene.tray.find(({ group }) => group.userData.token === state.holding);
    scene.holding.visible = !!held && !state.isDone;
    if (held) scene.holding.position.set(held.group.position.x, 0.12, held.group.position.z);
  };

  /** Sends tile `id` to its slot (or home) with a short glide. */
  const placeTiles = () =>
    scene.tiles.forEach((tile, id) => {
      const slot = state.slots.indexOf(id);
      const to = slot >= 0 ? scene.spots.slots[slot].clone().setY(0.05) : tile.home;
      void tween.to(tile.group.position, { x: to.x, y: to.y, z: to.z }, 0.25, EASE.outCubic);
    });

  const courierRun = async () => {
    const { position } = scene.courier;
    const { courierHome: home, courierWork: work } = scene.spots;
    await tween.to(position, { x: home.x, z: home.z }, 0.2);
    await tween.to(position, { x: work.x, z: work.z }, 0.35, EASE.inOutCubic);
  };

  const start = (index: number) => {
    const task = spec.tasks[index];
    Object.assign(state, { task: index, holding: null, small: [], big: [], reading: [], slots: [null, null, null], isBusy: false });
    scene.setPrompt(promptOf(spec, task, labels), task.kind === "argue");
    placeTiles();
    refresh();
    hud();
    if (!includes(state.seen, task.kind)) {
      state.seen = [...state.seen, task.kind];
      toast(hintOf(task.kind));
    }
    if (task.kind === "argue" || task.kind === "judge") return;
    scene.crate.group.scale.setScalar(0.01);
    void courierRun().then(() => tween.to(scene.crate.group.scale, { x: 1, y: 1, z: 1 }, 0.3, EASE.outBack));
  };

  /** After a finished task: a short pause, then the next task or the win. */
  const advance = async () => {
    state.isBusy = true;
    await tween.wait(0.6);
    if (!alive() || state.isDone) return;
    if (state.task + 1 >= spec.tasks.length) return win(scene.spots.mat.clone().setY(1));
    start(state.task + 1);
  };

  const codeOf = (task: TaskSpec) => (task.kind === "unpack" ? codeText(spec, task.from, task.pair, labels) : "");

  return { current, start, advance, refresh, placeTiles, readingText, codeOf };
}

export type Tasks = ReturnType<typeof createTasks>;
