import { clamp, constant, isEqual } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { gridX, GRID_Z } from "./plan";
import type { Play } from "./play";
import { inWindow } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Pair, Specification } from "./types";
import type { GuardedAction } from "../engine/types";

/** Height at which a click meets the bushes (their middle, so a click on a bush top still finds it). */
const PICK_Y = 0.2;

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the two actions. A mouse aims by
 * hovering and sends with a click; a touch aims with the first tap and sends
 * with a second tap on the same bush. Arrow keys move the aim over the
 * window, Enter or Space sends the trolley, Escape clears the aim.
 */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  scene: Scene,
  play: Play
) {
  const { aimAt, send, tell } = play;
  const pointAt = (x: number, y: number): Pair | null => {
    const hit = stage.pickGround(x, y, PICK_Y);
    if (!hit) return null;
    const local = scene.toSite(hit);
    const pair: Pair = [Math.round(local.x / gridX) || 0, Math.round(-local.z / GRID_Z) || 0];
    return inWindow(specification, pair) ? pair : null;
  };

  const onPointer = ({ clientX, clientY, kind }: StagePointer) => {
    if (state.isDone) return;
    const point = pointAt(clientX, clientY);
    const whenMove = () => aimAt(point, "move");
    const whenDown = () => {
      if (!point) return aimAt(null, "tap");
      if (isEqual(point, state.aim)) return void send(point);
      aimAt(point, "tap");
      tell(point);
    };
    match(kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const move = (leavesStep: number, waterStep: number) => {
    const from = state.aim ?? [1, 1];
    const pair: Pair = [
      clamp(from[0] + leavesStep, specification.window.leaves[0], specification.window.leaves[1]),
      clamp(from[1] + waterStep, specification.window.water[0], specification.window.water[1]),
    ];
    aimAt(pair, "key");
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const moveAimLeft = () => move(-1, 0);
    const moveAimRight = () => move(1, 0);
    const moveAimUp = () => move(0, 1);
    const moveAimDown = () => move(0, -1);
    const sendToAim = () => state.aim && send(state.aim);
    const clearAim = () => aimAt(null, "key");
    return match(key)
      .with("ArrowLeft", handled(moveAimLeft))
      .with("ArrowRight", handled(moveAimRight))
      .with("ArrowUp", handled(moveAimUp))
      .with("ArrowDown", handled(moveAimDown))
      .with("Enter", " ", handled(sendToAim))
      .with("Escape", handled(clearAim))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
