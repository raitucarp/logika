import type { IsometricStage } from "../engine";
import { bandsOf, type ScreenBox } from "./look";

/**
 * Camera framing on the playable items only (the gawangan with their cloths,
 * labels and clue chips, and the papan; the workshop around them may be
 * cropped), between the HUD band at the top and the overlay buttons at the
 * bottom. A new step glides the camera to its own framing.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
const MARGIN = 0.18;

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/**
 * Half-height of the view and how far its centre sits above the box centre,
 * so the box fills the band between the HUD and the overlay buttons. The
 * stage widens portrait views (aspect < 1.1) by 1.25 / aspect itself.
 */
export function viewOf(box: ScreenBox, width: number, height: number) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const aspect = width / height;
  const { top, bottom } = bandsOf(width, height);
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const real = Math.max(halfWidth / aspect, (screenY1 - screenY0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < 1.1 ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pixelsPerUnit = (box: ScreenBox, width: number, height: number) =>
  height / (2 * viewOf(box, width, height).real);

interface Look {
  readonly screenX: number;
  readonly screenY: number;
  readonly real: number;
}

/** Keeps the stage framed on the box; call `fit(dt)` every frame. `aim` changes the box (glides there unless `jump`). */
export function createFramer(stage: IsometricStage) {
  const { setView, canvas } = stage;
  const now: { look: Look | null; goal: Look | null; box: ScreenBox | null; width: number; height: number } = {
    look: null,
    goal: null,
    box: null,
    width: 0,
    height: 0,
  };

  const goalOf = (box: ScreenBox, width: number, height: number): Look => {
    const { screenX0, screenX1, screenY0, screenY1 } = box;
    const view = viewOf(box, width, height);
    return { screenX: (screenX0 + screenX1) / 2, screenY: (screenY0 + screenY1) / 2 + view.lift, real: view.real };
  };

  const apply = ({ screenX, screenY, real }: Look, width: number, height: number) => {
    const ground = groundAt(screenX, screenY);
    setView({ x: ground.x, z: ground.z }, width / height < 1.1 ? (real * (width / height)) / 1.25 : real);
  };

  const fit = (deltaSeconds: number) => {
    const [width, height] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (!now.box) return;
    const isResized = Math.abs(width - now.width) >= 1 || Math.abs(height - now.height) >= 1;
    if (isResized) Object.assign(now, { width, height, goal: goalOf(now.box, width, height) });
    const { goal } = now;
    if (!goal) return;
    const { look } = now;
    if (!look || isResized) {
      now.look = { ...goal };
      return apply(goal, width, height);
    }
    const easing = 1 - Math.exp(-deltaSeconds * 6);
    const next = {
      screenX: look.screenX + (goal.screenX - look.screenX) * easing,
      screenY: look.screenY + (goal.screenY - look.screenY) * easing,
      real: look.real + (goal.real - look.real) * easing,
    };
    const isStill =
      Math.abs(next.screenX - look.screenX) + Math.abs(next.screenY - look.screenY) + Math.abs(next.real - look.real) <
      1e-4;
    if (isStill) return;
    now.look = next;
    apply(next, width, height);
  };

  const aim = (box: ScreenBox, isJump: boolean) => {
    now.box = box;
    if (now.width > 0) now.goal = goalOf(box, now.width, now.height);
    if (isJump) now.look = null;
    if (isJump) Object.assign(now, { width: 0, height: 0 });
  };

  return { fit, aim };
}
