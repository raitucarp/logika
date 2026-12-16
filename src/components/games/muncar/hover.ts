import { match } from "ts-pattern";
import { balance, lowest, step } from "./slips";
import { crateAt, laneExit, walkable } from "./board";
import { worldOf } from "./geo";
import { move, type Outcome } from "./rules";
import type { Scene } from "./scene";
import { retext } from "./sprites";
import type { SessionState } from "./state";
import { fill, slipText } from "./text";
import type { Dir, Labels, Slip, Spec } from "./types";

/**
 * Pointer feedback: a ring under the hovered tile; a glowing strip along
 * the hovered crate's (or pad's, or stall's, or first checked slip's)
 * diagonal, which is its whole class and runs on beyond the window; and,
 * when Wahyu stands next to the hovered crate, a sign at the place the push
 * would send it, saying what it would write (kept, corrected, refused…).
 */

const hintOf = (labels: Labels, spec: Spec, o: Outcome): { text: string; at: Slip } | null =>
  match(o)
    .with({ kind: "push" }, (x) => ({ text: fill(x.loaded ? labels.hintLoad : x.moved.drift === x.crate.drift ? labels.hintKeep : labels.hintShift, { s: slipText(labels, x.moved.at) }), at: x.moved.at }))
    .with({ kind: "sea" }, (x) => ({ text: labels.hintSea, at: x.to }))
    .with({ kind: "far" }, (x) => ({ text: fill(labels.hintFar, { s: slipText(labels, (spec.far ?? [])[x.stall]) }), at: step(x.crate.at, [1, 1]) }))
    .with({ kind: "farNone" }, { kind: "farInked" }, (x) => ({ text: labels.hintFarNone, at: step(x.crate.at, [1, 1]) }))
    .with({ kind: "merge" }, (x) => ({ text: fill(labels.hintMerge, { s: slipText(labels, x.made.at) }), at: x.made.at }))
    .with({ kind: "machine" }, (x) => ({ text: fill(labels.hintMachine, { s: slipText(labels, x.made.at) }), at: x.made.at }))
    .with({ kind: "stuck" }, { kind: "mergeStuck" }, { kind: "machineStuck" }, (x) => ({ text: labels.hintStuck, at: x.to }))
    .with({ kind: "early" }, (x) => ({ text: labels.hintStuck, at: x.crate.at }))
    .otherwise(() => null);

export function createHover(spec: Spec, labels: Labels, scene: Scene) {
  const { palette } = scene;
  const style = { color: palette.ink, background: palette.paper, border: palette.ink, size: 0.3 };
  const shown = { hint: "" };

  const showLane = (index: number | null) => {
    const exit = index === null ? null : laneExit(spec, index);
    scene.lane.visible = exit !== null;
    if (index === null || exit === null) return;
    const start = lowest(index);
    const from: Slip = [start[0] - 0.5, start[1] - 0.5];
    const to: Slip = [exit[0] + 2.5, exit[1] + 2.5];
    scene.lane.position.copy(worldOf([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], 0.015));
    scene.lane.scale.z = (to[0] - from[0]) * Math.SQRT2;
  };

  const laneIndex = (state: SessionState, tile: Slip | undefined, far: number | undefined): number | null => {
    const first = state.checking?.first?.slip;
    if (first) return balance(first);
    if (far !== undefined) return balance((spec.far ?? [])[far]);
    if (!tile) return null;
    const crate = crateAt(state.board, tile);
    if (crate) return balance(crate.at);
    const pad = (spec.pads ?? []).find((p) => p[0] === tile[0] && p[1] === tile[1]);
    return pad ? balance(pad) : null;
  };

  const sync = (state: SessionState) => {
    const tile = state.hover?.tile;
    const onFloor = !!tile && walkable(spec, tile) && !state.done;
    scene.hover.visible = onFloor;
    if (tile && onFloor) scene.hover.position.copy(worldOf(tile, 0.03));
    showLane(state.done ? null : laneIndex(state, tile, state.hover?.far));
    const w = state.board.wahyu;
    const dir: Dir | null = tile ? [tile[0] - w[0], tile[1] - w[1]] : null;
    const near = !!dir && Math.max(Math.abs(dir[0]), Math.abs(dir[1])) === 1;
    const hint = near && tile && crateAt(state.board, tile) && !state.checking && !state.busy ? hintOf(labels, spec, move(spec, state.board, dir).outcome) : null;
    scene.hint.visible = !!hint;
    if (!hint) return;
    if (hint.text !== shown.hint) retext(scene.hint, hint.text, style);
    shown.hint = hint.text;
    scene.hint.position.copy(worldOf(hint.at, (scene.layer.plan?.crateLabelY ?? 1) + 0.35));
  };

  return { sync };
}
