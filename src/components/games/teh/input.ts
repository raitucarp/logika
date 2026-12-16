import { clamp, isEqual } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { GX, GZ } from "./plan";
import type { Play } from "./play";
import { inWindow } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Pair, Spec } from "./types";

/** Height at which a click meets the bushes (their middle, so a click on a bush top still finds it). */
const PICK_Y = 0.2;

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the two actions. A mouse aims by
 * hovering and sends with a click; a touch aims with the first tap and sends
 * with a second tap on the same bush. Arrow keys move the aim over the
 * window, Enter or Space sends the trolley, Escape clears the aim.
 */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, scene: Scene, play: Play) {
  const pointAt = (x: number, y: number): Pair | null => {
    const hit = stage.pickGround(x, y, PICK_Y);
    if (!hit) return null;
    const local = scene.toSite(hit);
    const p: Pair = [Math.round(local.x / GX) || 0, Math.round(-local.z / GZ) || 0];
    return inWindow(spec, p) ? p : null;
  };

  const onPointer = (e: StagePointer) => {
    if (state.done) return;
    const p = pointAt(e.clientX, e.clientY);
    match(e.kind)
      .with("move", () => play.aimAt(p, "move"))
      .with("down", () => {
        if (!p) return play.aimAt(null, "tap");
        if (isEqual(p, state.aim)) return void play.send(p);
        play.aimAt(p, "tap");
        play.tell(p);
      })
      .with("up", () => undefined)
      .exhaustive();
  };

  const move = (da: number, db: number) => {
    const from = state.aim ?? [1, 1];
    const p: Pair = [clamp(from[0] + da, spec.window.a[0], spec.window.a[1]), clamp(from[1] + db, spec.window.b[0], spec.window.b[1])];
    play.aimAt(p, "key");
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .with("ArrowLeft", handled(() => move(-1, 0)))
      .with("ArrowRight", handled(() => move(1, 0)))
      .with("ArrowUp", handled(() => move(0, 1)))
      .with("ArrowDown", handled(() => move(0, -1)))
      .with("Enter", " ", handled(() => state.aim && play.send(state.aim)))
      .with("Escape", handled(() => play.aimAt(null, "key")))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
