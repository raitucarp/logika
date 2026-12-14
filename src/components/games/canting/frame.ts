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
export function viewOf(box: ScreenBox, w: number, h: number) {
  const aspect = w / h;
  const { top, bottom } = bandsOf(w, h);
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const real = Math.max(halfW / aspect, (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < 1.1 ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pxPerUnit = (box: ScreenBox, w: number, h: number) => h / (2 * viewOf(box, w, h).real);

interface Look {
  sx: number;
  sy: number;
  real: number;
}

/** Keeps the stage framed on the box; call `fit(dt)` every frame. `aim` changes the box (glides there unless `jump`). */
export function createFramer(stage: IsoStage) {
  const now: { look: Look | null; goal: Look | null; box: ScreenBox | null; w: number; h: number } = { look: null, goal: null, box: null, w: 0, h: 0 };

  const goalOf = (box: ScreenBox, w: number, h: number): Look => {
    const v = viewOf(box, w, h);
    return { sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + v.lift, real: v.real };
  };

  const apply = (look: Look, w: number, h: number) => {
    const g = groundAt(look.sx, look.sy);
    stage.setView({ x: g.x, z: g.z }, w / h < 1.1 ? (look.real * (w / h)) / 1.25 : look.real);
  };

  const fit = (dt: number) => {
    const [w, h] = [Math.max(1, stage.canvas.clientWidth), Math.max(1, stage.canvas.clientHeight)];
    if (!now.box) return;
    const resized = Math.abs(w - now.w) >= 1 || Math.abs(h - now.h) >= 1;
    if (resized) Object.assign(now, { w, h, goal: goalOf(now.box, w, h) });
    const goal = now.goal;
    if (!goal) return;
    const look = now.look;
    if (!look || resized) {
      now.look = { ...goal };
      return apply(goal, w, h);
    }
    const k = 1 - Math.exp(-dt * 6);
    const next = { sx: look.sx + (goal.sx - look.sx) * k, sy: look.sy + (goal.sy - look.sy) * k, real: look.real + (goal.real - look.real) * k };
    const still = Math.abs(next.sx - look.sx) + Math.abs(next.sy - look.sy) + Math.abs(next.real - look.real) < 1e-4;
    if (still) return;
    now.look = next;
    apply(next, w, h);
  };

  const aim = (box: ScreenBox, jump: boolean) => {
    now.box = box;
    if (now.w > 0) now.goal = goalOf(box, now.w, now.h);
    if (jump) now.look = null;
    if (jump) Object.assign(now, { w: 0, h: 0 });
  };

  return { fit, aim };
}
