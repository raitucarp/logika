import * as THREE from "three";
import { includes, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { EASE } from "../engine";
import { COURIER_HOME, COURIER_WORK, MAT, SLOTS } from "./layout";
import { encode, normBox, type Box } from "./rules";
import type { Ctx, Outcome } from "./outcome";
import { boxText, codeText, fill, msgText, nameOf, scribeName } from "./text";
import type { TaskKind, TaskSpec } from "./types";

/** Starting each task (what the mat, the order board and the floor show) and moving on to the next one. */

/** Inner sets onto baskets: the smaller set into the small basket, the other into the big one. */
const basketsOf = (box: Box): [string[], string[]] => {
  const [a, b] = sortBy(normBox(box), "length");
  return [a ?? [], b ?? []];
};

/** The box a task shows on the mat (packing shows what the player has packed). */
export const boxOf = (t: TaskSpec, small: string[], big: string[]): Box =>
  match(t)
    .with({ kind: "pack" }, () => normBox([small, big]))
    .with({ kind: "unpack" }, (u) => encode(u.from, u.pair))
    .with({ kind: "sort" }, (s) => normBox(s.box))
    .otherwise(() => []);

export function createTasks(ctx: Ctx, out: Outcome) {
  const { tween, spec, labels, scene, state } = ctx;
  const current = () => spec.tasks[state.task];

  const readingText = () => {
    const [a, b] = map([0, 1], (i) => (state.reading[i] ? nameOf(spec, state.reading[i]) : labels.blank));
    return fill(labels.reading, { a, b });
  };

  const promptOf = (t: TaskSpec) =>
    match(t)
      .with({ kind: "pack" }, (p) => fill(labels.promptPack, { msg: msgText(spec, p.pair, labels), scribe: scribeName(p.to, labels) }))
      .with({ kind: "unpack" }, (u) => fill(labels.promptUnpack, { scribe: scribeName(u.from, labels) }))
      .with({ kind: "sort" }, () => labels.promptSort)
      .with({ kind: "judge" }, (j) => fill(labels.promptJudge, { text: j.text }))
      .with({ kind: "argue" }, (a) => a.ask)
      .exhaustive();

  const hintOf = (k: TaskKind) =>
    match(k)
      .with("pack", () => labels.hintPack)
      .with("unpack", () => labels.hintUnpack)
      .with("sort", () => labels.hintSort)
      .with("judge", () => labels.hintJudge)
      .with("argue", () => labels.hintArgue)
      .exhaustive();

  /** Brings the diorama in step with the state: mat, held token, tiles, hover marker. */
  const refresh = () => {
    const t = current();
    if (t && (t.kind === "pack" || t.kind === "unpack" || t.kind === "sort")) {
      const box = boxOf(t, state.small, state.big);
      const [small, big] = t.kind === "pack" ? [state.small, state.big] : basketsOf(box);
      const tag = match(t)
        .with({ kind: "unpack" }, (u) => `${fill(labels.tagFrom, { scribe: scribeName(u.from, labels) })} · ${readingText()}`)
        .with({ kind: "sort" }, () => labels.tagNone)
        .otherwise(() => null);
      scene.crate.show(small, big, boxText(spec, box, labels), tag);
    } else scene.crate.hide();
    const arguing = t?.kind === "argue";
    const handsOn = t?.kind === "pack" || t?.kind === "unpack";
    scene.tiles.forEach((v) => (v.group.visible = arguing));
    scene.tray.forEach((x) => (x.group.visible = handsOn));
    const held = scene.tray.find((x) => x.group.userData.token === state.holding);
    scene.holding.visible = !!held && !state.done;
    if (held) scene.holding.position.set(held.group.position.x, 0.12, held.group.position.z);
  };

  /** Sends tile `id` to its slot (or home) with a short glide. */
  const placeTiles = () =>
    scene.tiles.forEach((v, id) => {
      const slot = state.slots.indexOf(id);
      const to = slot >= 0 ? SLOTS[slot].clone().setY(0.05) : v.home;
      void tween.to(v.group.position, { x: to.x, y: to.y, z: to.z }, 0.25, EASE.outCubic);
    });

  const courierRun = async () => {
    const c = scene.courier.position;
    await tween.to(c, { x: COURIER_HOME.x, z: COURIER_HOME.z }, 0.2);
    await tween.to(c, { x: COURIER_WORK.x, z: COURIER_WORK.z }, 0.35, EASE.inOutCubic);
  };

  const start = (i: number) => {
    const t = spec.tasks[i];
    Object.assign(state, { task: i, holding: null, small: [], big: [], reading: [], slots: [null, null, null], busy: false });
    scene.setPrompt(promptOf(t), t.kind === "argue");
    placeTiles();
    refresh();
    out.hud();
    if (!includes(state.seen, t.kind)) {
      state.seen = [...state.seen, t.kind];
      out.toast(hintOf(t.kind));
    }
    if (t.kind === "argue" || t.kind === "judge") return;
    scene.crate.group.scale.setScalar(0.01);
    void courierRun().then(() => tween.to(scene.crate.group.scale, { x: 1, y: 1, z: 1 }, 0.3, EASE.outBack));
  };

  /** After a finished task: a short pause, then the next task or the win. */
  const advance = async () => {
    state.busy = true;
    await tween.wait(0.6);
    if (!ctx.alive() || state.done) return;
    if (state.task + 1 >= spec.tasks.length) return out.win(new THREE.Vector3(MAT.x, 1, MAT.z));
    start(state.task + 1);
  };

  const codeOf = (t: TaskSpec) => (t.kind === "unpack" ? codeText(spec, t.from, t.pair, labels) : "");

  return { current, start, advance, refresh, placeTiles, readingText, codeOf };
}

export type Tasks = ReturnType<typeof createTasks>;
