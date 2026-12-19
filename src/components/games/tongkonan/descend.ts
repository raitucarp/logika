import * as THREE from "three";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { atBottom, nextClaim, overlapSide, type Corner, type Region } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { claimVars, fill } from "./text";
import type { Labels } from "./types";

/**
 * The descent. The player picks the overlap square (it becomes the new
 * floor) and a bare corner (it becomes the new panel); with both picked,
 * the saw cuts and the yard zooms into the overlap. The new claim is
 * (2n − m)/(m − n), and its mismatch is the old one with the sides swapped:
 * if the old claim had been exact, the new one would be exact too, and
 * smaller, forever. The descent ends when panel and floor are equal.
 * With `predict`, the player first names the new claim on a plaque.
 */
export function createDescent(labels: Labels, state: SessionState, flow: Flow, scene: Scene, tween: Tweener, snap: () => void, at: (c: Corner | null) => THREE.Vector3) {
  const { wait, to } = tween;
  const { layer, panels } = scene;
  const { sync, finish, toast, idle, good, mistake } = flow;
  const { bottom, cutDone, guessFirst, floatFloor, floatPanel, cutSingle, guessWrong, floatOk, guessRight } = labels;
  const right = () => `${2 * state.claim.n - state.claim.m}/${state.claim.m - state.claim.n}`;
  const waiting = () => {
    const step = flow.step();
    return step.kind === "descend" && !!step.predict && !state.isGuessed;
  };

  const cut = async () => {
    const old = state.claim;
    const board = layer.floor?.board;
    state.isBusy = true;
    sync();
    const k = old.m / Math.max(1, overlapSide(old));
    await wait(0.35);
    await Promise.all([
      board ? to(board.scale, { x: k, z: k }, 0.9) : Promise.resolve(),
      to(panels.group.scale, { x: k, z: k }, 0.9),
    ]);
    const claim = nextClaim(old);
    Object.assign(state, { claim, descents: state.descents + 1, isPickingO: false, pickB: null, isGuessed: false });
    board?.scale.set(1, 1, 1);
    panels.group.scale.set(1, 1, 1);
    snap();
    state.isBusy = false;
    sync();
    if (atBottom(claim)) return finish(fill(bottom, { ...claimVars(claim), m0: old.m, n0: old.n }), at(null), 3.4);
    toast(fill(cutDone, { ...claimVars(claim), m0: old.m, n0: old.n }), "info");
  };

  const ready = () => {
    sync();
    if (state.isPickingO && state.pickB !== null) void cut();
  };

  const pick = (region: Region) => {
    if (!idle() || flow.step().kind !== "descend") return;
    if (waiting()) return toast(guessFirst, "info");
    match(region)
      .with({ kind: "overlap" }, () => {
        if (state.isPickingO) return;
        state.isPickingO = true;
        good(at(null), floatFloor);
        ready();
      })
      .with({ kind: "bare" }, ({ corner }) => {
        if (state.pickB === corner) return;
        state.pickB = corner;
        good(at(corner), floatPanel);
        ready();
      })
      .with({ kind: "single" }, () => mistake(cutSingle, at(null)))
      .with({ kind: "out" }, () => undefined)
      .exhaustive();
  };

  /** The plaques: "overlap → floor" and "bare corner → panel" (the first bare corner). */
  const plaque = (which: "overlap" | "bare", bare: Corner) => pick(which === "overlap" ? { kind: "overlap" } : { kind: "bare", corner: bare });

  const guess = (id: string) => {
    if (!idle() || !waiting()) return;
    if (id !== right()) return mistake(fill(guessWrong, { ...claimVars(state.claim), g: id, r: right() }), at(null));
    state.isGuessed = true;
    good(at(null), floatOk);
    toast(fill(guessRight, { ...claimVars(state.claim), r: right() }), "good");
  };

  return { pick, plaque, guess };
}

export type Descent = ReturnType<typeof createDescent>;
