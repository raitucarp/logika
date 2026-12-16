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
  const right = () => `${2 * state.claim.n - state.claim.m}/${state.claim.m - state.claim.n}`;
  const waiting = () => {
    const step = flow.step();
    return step.kind === "descend" && !!step.predict && !state.guessed;
  };

  const cut = async () => {
    const old = state.claim;
    const board = scene.layer.floor?.board;
    state.busy = true;
    flow.sync();
    const k = old.m / Math.max(1, overlapSide(old));
    await tween.wait(0.35);
    await Promise.all([
      board ? tween.to(board.scale, { x: k, z: k }, 0.9) : Promise.resolve(),
      tween.to(scene.panels.group.scale, { x: k, z: k }, 0.9),
    ]);
    const claim = nextClaim(old);
    Object.assign(state, { claim, descents: state.descents + 1, pickO: false, pickB: null, guessed: false });
    board?.scale.set(1, 1, 1);
    scene.panels.group.scale.set(1, 1, 1);
    snap();
    state.busy = false;
    flow.sync();
    if (atBottom(claim)) return flow.finish(fill(labels.bottom, { ...claimVars(claim), m0: old.m, n0: old.n }), at(null), 3.4);
    flow.toast(fill(labels.cutDone, { ...claimVars(claim), m0: old.m, n0: old.n }), "info");
  };

  const ready = () => {
    flow.sync();
    if (state.pickO && state.pickB !== null) void cut();
  };

  const pick = (r: Region) => {
    if (!flow.idle() || flow.step().kind !== "descend") return;
    if (waiting()) return flow.toast(labels.guessFirst, "info");
    match(r)
      .with({ kind: "overlap" }, () => {
        if (state.pickO) return;
        state.pickO = true;
        flow.good(at(null), labels.floatFloor);
        ready();
      })
      .with({ kind: "bare" }, (b) => {
        if (state.pickB === b.corner) return;
        state.pickB = b.corner;
        flow.good(at(b.corner), labels.floatPanel);
        ready();
      })
      .with({ kind: "single" }, () => flow.mistake(labels.cutSingle, at(null)))
      .with({ kind: "out" }, () => undefined)
      .exhaustive();
  };

  /** The plaques: "overlap → floor" and "bare corner → panel" (the first bare corner). */
  const plaque = (which: "overlap" | "bare", bare: Corner) => pick(which === "overlap" ? { kind: "overlap" } : { kind: "bare", corner: bare });

  const guess = (id: string) => {
    if (!flow.idle() || !waiting()) return;
    if (id !== right()) return flow.mistake(fill(labels.guessWrong, { ...claimVars(state.claim), g: id, r: right() }), at(null));
    state.guessed = true;
    flow.good(at(null), labels.floatOk);
    flow.toast(fill(labels.guessRight, { ...claimVars(state.claim), r: right() }), "good");
  };

  return { pick, plaque, guess };
}

export type Descent = ReturnType<typeof createDescent>;
