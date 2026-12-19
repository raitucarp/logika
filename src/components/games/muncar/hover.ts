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

const hintOf = (labels: Labels, { far }: Spec, outcome: Outcome): { text: string; at: Slip } | null =>
  match(outcome)
    .with({ kind: "push" }, ({ isLoaded, moved, crate }) => ({ text: fill(match(isLoaded)
      .when(() => isLoaded, () => labels.hintLoad)
      .when(() => moved.drift === crate.drift, () => labels.hintKeep)
      .otherwise(() => labels.hintShift), { s: slipText(labels, moved.at) }), at: moved.at }))
    .with({ kind: "sea" }, ({ to }) => ({ text: labels.hintSea, at: to }))
    .with({ kind: "far" }, ({ stall, crate }) => ({ text: fill(labels.hintFar, { s: slipText(labels, (far ?? [])[stall]) }), at: step(crate.at, [1, 1]) }))
    .with({ kind: "farNone" }, { kind: "farInked" }, ({ crate }) => ({ text: labels.hintFarNone, at: step(crate.at, [1, 1]) }))
    .with({ kind: "merge" }, ({ made }) => ({ text: fill(labels.hintMerge, { s: slipText(labels, made.at) }), at: made.at }))
    .with({ kind: "machine" }, ({ made }) => ({ text: fill(labels.hintMachine, { s: slipText(labels, made.at) }), at: made.at }))
    .with({ kind: "stuck" }, { kind: "mergeStuck" }, { kind: "machineStuck" }, ({ to }) => ({ text: labels.hintStuck, at: to }))
    .with({ kind: "early" }, ({ crate }) => ({ text: labels.hintStuck, at: crate.at }))
    .otherwise(() => null);

export function createHover(spec: Spec, labels: Labels, scene: Scene) {
  const { palette, lane, layer } = scene;
  const style = { color: palette.ink, background: palette.paper, border: palette.ink, size: 0.3 };
  const shown = { hint: "" };

  const showLane = (index: number | null) => {
    const exit = index === null ? null : laneExit(spec, index);
    lane.visible = exit !== null;
    if (index === null || exit === null) return;
    const start = lowest(index);
    const from: Slip = [start[0] - 0.5, start[1] - 0.5];
    const to: Slip = [exit[0] + 2.5, exit[1] + 2.5];
    lane.position.copy(worldOf([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], 0.015));
    lane.scale.z = (to[0] - from[0]) * Math.SQRT2;
  };

  const laneIndex = (state: SessionState, tile: Slip | undefined, far: number | undefined): number | null => {
    const first = state.checking?.first?.slip;
    if (first) return balance(first);
    if (far !== undefined) return balance((spec.far ?? [])[far]);
    if (!tile) return null;
    const crate = crateAt(state.board, tile);
    if (crate) return balance(crate.at);
    const pad = (spec.pads ?? []).find((slip) => slip[0] === tile[0] && slip[1] === tile[1]);
    return pad ? balance(pad) : null;
  };

  const sync = (state: SessionState) => {
    const tile = state.hover?.tile;
    const isOnFloor = !!tile && walkable(spec, tile) && !state.isDone;
    scene.hover.visible = isOnFloor;
    if (tile && isOnFloor) scene.hover.position.copy(worldOf(tile, 0.03));
    showLane(state.isDone ? null : laneIndex(state, tile, state.hover?.far));
    const { wahyu } = state.board;
    const direction: Dir | null = tile ? [tile[0] - wahyu[0], tile[1] - wahyu[1]] : null;
    const isNear = !!direction && Math.max(Math.abs(direction[0]), Math.abs(direction[1])) === 1;
    const hint = isNear && tile && crateAt(state.board, tile) && !state.checking && !state.isBusy ? hintOf(labels, spec, move(spec, state.board, direction).outcome) : null;
    scene.hint.visible = !!hint;
    if (!hint) return;
    if (hint.text !== shown.hint) retext(scene.hint, hint.text, style);
    shown.hint = hint.text;
    scene.hint.position.copy(worldOf(hint.at, (layer.plan?.crateLabelY ?? 1) + 0.35));
  };

  return { sync };
}
