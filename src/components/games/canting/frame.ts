import type { IsoStage } from "../engine";
import { bandsOf, type ScreenBox } from "./look";

/**
 * Camera framing on the playable items only (the gawangan with their cloths,
 * labels and clue chips, and the papan; the workshop around them may be
 * cropped), between the HUD band at the top and the overlay buttons at the
 * bottom. A new step glides the camera to its own framing.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const MARGIN = 0.18;

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/**
 * Half-height of the view and how far its centre sits above the box centre,
 * so the box fills the band between the HUD and the overlay buttons. The
 * stage widens portrait views (aspect < 1.1) by 1.25 / aspect itself.
 */
export function viewOf(box: ScreenBox, width: number, height: number) {
  const { sx1, sx0, sy1, sy0 } = box;
  const aspect = width / height;
  const { top, bottom } = bandsOf(width, height);
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const real = Math.max(halfW / aspect, (sy1 - sy0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < 1.1 ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pxPerUnit = (box: ScreenBox, width: number, height: number) => height / (2 * viewOf(box, width, height).real);

interface Look {
  readonly sx: number;
  readonly sy: number;
  readonly real: number;
}

/** Keeps the stage framed on the box; call `fit(dt)` every frame. `aim` changes the box (glides there unless `jump`). */
export function createFramer(stage: IsoStage) {
  const { setView, canvas } = stage;
  const now: { look: Look | null; goal: Look | null; box: ScreenBox | null; w: number; h: number } = { look: null, goal: null, box: null, w: 0, h: 0 };

  const goalOf = (box: ScreenBox, width: number, height: number): Look => {
    const { sx0, sx1, sy0, sy1 } = box;
    const view = viewOf(box, width, height);
    return { sx: (sx0 + sx1) / 2, sy: (sy0 + sy1) / 2 + view.lift, real: view.real };
  };

  const apply = ({ sx, sy, real }: Look, width: number, height: number) => {
    const ground = groundAt(sx, sy);
    setView({ x: ground.x, z: ground.z }, width / height < 1.1 ? (real * (width / height)) / 1.25 : real);
  };

  const fit = (deltaSeconds: number) => {
    const [w, h] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (!now.box) return;
    const isResized = Math.abs(w - now.w) >= 1 || Math.abs(h - now.h) >= 1;
    if (isResized) Object.assign(now, { w, h, goal: goalOf(now.box, w, h) });
    const { goal } = now;
    if (!goal) return;
    const { look } = now;
    if (!look || isResized) {
      now.look = { ...goal };
      return apply(goal, w, h);
    }
    const k = 1 - Math.exp(-deltaSeconds * 6);
    const next = { sx: look.sx + (goal.sx - look.sx) * k, sy: look.sy + (goal.sy - look.sy) * k, real: look.real + (goal.real - look.real) * k };
    const isStill = Math.abs(next.sx - look.sx) + Math.abs(next.sy - look.sy) + Math.abs(next.real - look.real) < 1e-4;
    if (isStill) return;
    now.look = next;
    apply(next, w, h);
  };

  const aim = (box: ScreenBox, isJump: boolean) => {
    now.box = box;
    if (now.w > 0) now.goal = goalOf(box, now.w, now.h);
    if (isJump) now.look = null;
    if (isJump) Object.assign(now, { w: 0, h: 0 });
  };

  return { fit, aim };
}
