import { match } from "ts-pattern";
import { balance, lowest, step } from "./slips";
import { crateAt, laneExit, walkable } from "./board";
import { worldOf } from "./geometry";
import { move } from "./rules";
import { type Outcome } from "./rules-outcomes";
import type { Scene } from "./scene";
import { retext } from "./sprites";
import type { SessionState } from "./state";
import { fill, slipText } from "./text";
import type { Direction, Labels, Slip, Specification } from "./types";
import { constant } from "lodash-es";
import type { Crate } from "./board";

interface WhenPushInput {
  isLoaded: boolean;
  moved: Crate;
  crate: Crate;
}

interface WhenSeaInput {
  to: Slip;
}

interface WhenFarInput {
  stall: number;
  crate: Crate;
}

interface WhenFarNoneOrFarInkedInput {
  crate: Crate;
}

interface WhenMergeInput {
  made: Crate;
}

/**
 * Pointer feedback: a ring under the hovered tile; a glowing strip along
 * the hovered crate's (or pad's, or stall's, or first checked slip's)
 * diagonal, which is its whole class and runs on beyond the window; and,
 * when Wahyu stands next to the hovered crate, a sign at the place the push
 * would send it, saying what it would write (kept, corrected, refused…).
 */

const hintOf = (labels: Labels, { far }: Specification, outcome: Outcome): { text: string; at: Slip } | null => {
  const whenPush = ({ isLoaded, moved, crate }: WhenPushInput) => ({
    text: fill(
      match(isLoaded)
        .when(constant(isLoaded), constant(labels.hintLoad))
        .when(constant(moved.drift === crate.drift), constant(labels.hintKeep))
        .otherwise(constant(labels.hintShift)),
      { s: slipText(labels, moved.at) }
    ),
    at: moved.at,
  });
  const whenSea = ({ to }: WhenSeaInput) => ({ text: labels.hintSea, at: to });
  const whenFar = ({ stall, crate }: WhenFarInput) => ({
    text: fill(labels.hintFar, { s: slipText(labels, (far ?? [])[stall]) }),
    at: step(crate.at, [1, 1]),
  });
  const whenFarNoneOrFarInked = ({ crate }: WhenFarNoneOrFarInkedInput) => ({
    text: labels.hintFarNone,
    at: step(crate.at, [1, 1]),
  });
  const whenMerge = ({ made }: WhenMergeInput) => ({
    text: fill(labels.hintMerge, { s: slipText(labels, made.at) }),
    at: made.at,
  });
  const whenMachine = ({ made }: WhenMergeInput) => ({
    text: fill(labels.hintMachine, { s: slipText(labels, made.at) }),
    at: made.at,
  });
  const whenStuckOrMergeStuckOrMachineStuck = ({ to }: WhenSeaInput) => ({ text: labels.hintStuck, at: to });
  const whenEarly = ({ crate }: WhenFarNoneOrFarInkedInput) => ({ text: labels.hintStuck, at: crate.at });
  return match(outcome)
    .with({ kind: "push" }, whenPush)
    .with({ kind: "sea" }, whenSea)
    .with({ kind: "far" }, whenFar)
    .with({ kind: "farNone" }, { kind: "farInked" }, whenFarNoneOrFarInked)
    .with({ kind: "merge" }, whenMerge)
    .with({ kind: "machine" }, whenMachine)
    .with({ kind: "stuck" }, { kind: "mergeStuck" }, { kind: "machineStuck" }, whenStuckOrMergeStuckOrMachineStuck)
    .with({ kind: "early" }, whenEarly)
    .otherwise(constant(null));
};

export function createHover(specification: Specification, labels: Labels, scene: Scene) {
  const { palette, lane, layer } = scene;
  const style = { color: palette.ink, background: palette.paper, border: palette.ink, size: 0.3 };
  const shown = { hint: "" };

  const showLane = (index: number | null) => {
    const exit = index === null ? null : laneExit(specification, index);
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
    if (far !== undefined) return balance((specification.far ?? [])[far]);
    if (!tile) return null;
    const crate = crateAt(state.board, tile);
    if (crate) return balance(crate.at);
    const isPadTile = (slip: Slip) => slip[0] === tile[0] && slip[1] === tile[1];
    const pad = (specification.pads ?? []).find(isPadTile);
    return pad ? balance(pad) : null;
  };

  const synchronize = (state: SessionState) => {
    const tile = state.hover?.tile;
    const isOnFloor = !!tile && walkable(specification, tile) && !state.isDone;
    scene.hover.visible = isOnFloor;
    if (tile && isOnFloor) scene.hover.position.copy(worldOf(tile, 0.03));
    showLane(state.isDone ? null : laneIndex(state, tile, state.hover?.far));
    const { wahyu } = state.board;
    const direction: Direction | null = tile ? [tile[0] - wahyu[0], tile[1] - wahyu[1]] : null;
    const isNear = !!direction && Math.max(Math.abs(direction[0]), Math.abs(direction[1])) === 1;
    const hint =
      isNear && tile && crateAt(state.board, tile) && !state.checking && !state.isBusy
        ? hintOf(labels, specification, move(specification, state.board, direction).outcome)
        : null;
    scene.hint.visible = !!hint;
    if (!hint) return;
    if (hint.text !== shown.hint) retext(scene.hint, hint.text, style);
    shown.hint = hint.text;
    scene.hint.position.copy(worldOf(hint.at, (layer.plan?.crateLabelY ?? 1) + 0.35));
  };

  return { synchronize };
}
