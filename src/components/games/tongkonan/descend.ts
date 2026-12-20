import * as THREE from "three";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { atBottom, nextClaim, overlapSide, type Corner, type Region } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { claimVariables, fill } from "./text";
import type { Labels } from "./types";
import { constant } from "lodash-es";

interface WhenBareInput {
  corner: Corner;
}

type AtFunction = (targetCorner: Corner | null) => THREE.Vector3;

type PlaqueWhich = "overlap" | "bare";

/**
 * The descent. The player picks the overlap square (it becomes the new
 * floor) and a bare corner (it becomes the new panel); with both picked,
 * the saw cuts and the yard zooms into the overlap. The new claim is
 * (2n − m)/(m − n), and its mismatch is the old one with the sides swapped:
 * if the old claim had been exact, the new one would be exact too, and
 * smaller, forever. The descent ends when panel and floor are equal.
 * With `predict`, the player first names the new claim on a plaque.
 */
export function createDescent(
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  tween: Tweener,
  snap: VoidFunction,
  at: AtFunction
) {
  const { wait, to } = tween;
  const { layer, panels } = scene;
  const { synchronize, finish, toast, idle, good, mistake } = flow;
  const { bottom, cutDone, guessFirst, floatFloor, floatPanel, cutSingle, guessWrong, floatOk, guessRight } = labels;
  const right = () =>
    `${2 * state.claim.panelSide - state.claim.floorSide}/${state.claim.floorSide - state.claim.panelSide}`;
  const waiting = () => {
    const step = flow.step();
    return step.kind === "descend" && !!step.predict && !state.isGuessed;
  };

  const cut = async () => {
    const old = state.claim;
    const board = layer.floor?.board;
    state.isBusy = true;
    synchronize();
    const zoomFactor = old.floorSide / Math.max(1, overlapSide(old));
    await wait(0.35);
    await Promise.all([
      board ? to(board.scale, { x: zoomFactor, z: zoomFactor }, 0.9) : Promise.resolve(),
      to(panels.group.scale, { x: zoomFactor, z: zoomFactor }, 0.9),
    ]);
    const claim = nextClaim(old);
    Object.assign(state, {
      claim,
      descents: state.descents + 1,
      isPickingOverlap: false,
      pickedCorner: null,
      isGuessed: false,
    });
    board?.scale.set(1, 1, 1);
    panels.group.scale.set(1, 1, 1);
    snap();
    state.isBusy = false;
    synchronize();
    if (atBottom(claim))
      return finish(fill(bottom, { ...claimVariables(claim), m0: old.floorSide, n0: old.panelSide }), at(null), 3.4);
    toast(fill(cutDone, { ...claimVariables(claim), m0: old.floorSide, n0: old.panelSide }), "info");
  };

  const ready = () => {
    synchronize();
    if (state.isPickingOverlap && state.pickedCorner !== null) void cut();
  };

  const pick = (region: Region) => {
    if (!idle() || flow.step().kind !== "descend") return;
    if (waiting()) return toast(guessFirst, "info");
    const whenOverlap = () => {
      if (state.isPickingOverlap) return;
      state.isPickingOverlap = true;
      good(at(null), floatFloor);
      ready();
    };
    const whenBare = ({ corner }: WhenBareInput) => {
      if (state.pickedCorner === corner) return;
      state.pickedCorner = corner;
      good(at(corner), floatPanel);
      ready();
    };
    const whenSingle = () => mistake(cutSingle, at(null));
    match(region)
      .with({ kind: "overlap" }, whenOverlap)
      .with({ kind: "bare" }, whenBare)
      .with({ kind: "single" }, whenSingle)
      .with({ kind: "out" }, constant(undefined))
      .exhaustive();
  };

  /** The plaques: "overlap → floor" and "bare corner → panel" (the first bare corner). */
  const plaque = (which: PlaqueWhich, bare: Corner) =>
    pick(which === "overlap" ? { kind: "overlap" } : { kind: "bare", corner: bare });

  const guess = (id: string) => {
    if (!idle() || !waiting()) return;
    if (id !== right())
      return mistake(fill(guessWrong, { ...claimVariables(state.claim), g: id, r: right() }), at(null));
    state.isGuessed = true;
    good(at(null), floatOk);
    toast(fill(guessRight, { ...claimVariables(state.claim), r: right() }), "good");
  };

  return { pick, plaque, guess };
}

export type Descent = ReturnType<typeof createDescent>;
