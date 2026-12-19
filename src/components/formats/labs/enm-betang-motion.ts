import { find, findLast, forEach } from "lodash-es";
import { GAP, RUN_Z } from "./enm-betang-props";
import { BADGE_H, PLAQUE_H, type BetangRig } from "./enm-betang-scene";
import { TAG_ASPECT } from "./enm-betang-tags";

export interface BetangView {
  /** A new id restarts the run from the staircase; 0 means Tingang waits at the stair head. */
  readonly runId: number;
}

/** What the pointer is over: a door number, or null. Read each frame from a ref, never from React state. */
export interface BetangHover {
  door: number | null;
}

const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const HOP = 0.1;
const BADGE = { w: BADGE_H * TAG_ASPECT, h: BADGE_H };

/** Where Tingang is at time t of the run (door units), whether he is moving, and his heading (+1 right, −1 left). */
function runnerAt(rig: BetangRig, t: number) {
  const leg = find(rig.timeline, ({ start, dur }) => t >= start && t < start + dur);
  if (leg) {
    const u = (t - leg.start) / leg.dur;
    const far = Math.abs(leg.to - leg.from);
    return { x: leg.from + (leg.to - leg.from) * ease(u), lift: Math.sin(Math.PI * u) * HOP * Math.min(1, far / 2), isMoving: far > 0, dir: Math.sign(leg.to - leg.from) || 1 };
  }
  const done = findLast(rig.timeline, ({ start, dur }) => t >= start + dur);
  return { x: done ? done.to : 0, lift: 0, isMoving: false, dir: 1 };
}

/** One frame of the roll call: Tingang runs and hops between doors, each knocked door lights its lamp and shows its turn; the door under the pointer glows. */
export function stepBetang(rig: BetangRig | null, view: BetangView, hover: BetangHover, elapsed: number) {
  if (!rig) return;
  if (view.runId !== rig.lastRun) {
    rig.lastRun = view.runId;
    rig.startAt = elapsed;
  }
  const t = view.runId === 0 ? -1 : elapsed - rig.startAt;
  const me = t < 0 ? { x: 0, lift: 0, isMoving: false, dir: 1 } : runnerAt(rig, t);

  rig.runner.position.set(me.x * GAP, me.lift, RUN_Z + (t < 0 ? 0.25 : 0));
  const facing = me.isMoving ? Math.sign(me.dir) * (Math.PI / 2) : 0;
  rig.runner.rotation.y += (facing - rig.runner.rotation.y) * 0.25;
  forEach(rig.legs, ({ rotation }, i) => {
    rotation.x = me.isMoving ? Math.sin(elapsed * 16 + i * Math.PI) * 0.6 : rotation.x * 0.8;
  });

  forEach(rig.doors, ({ x, lampMat, leafMat, plaque, badge }) => {
    const at = rig.arrivals[String(x)];
    const isLit = t >= 0 && at !== undefined && t >= at;
    const knock = isLit && t - at < 0.35 ? 1.5 : 0;
    lampMat.emissiveIntensity += ((isLit ? 2.2 + knock : 0.05) - lampMat.emissiveIntensity) * 0.2;
    const isHovered = hover.door === x;
    leafMat.emissiveIntensity += ((isHovered ? 0.55 : 0) - leafMat.emissiveIntensity) * 0.25;
    const grow = isHovered ? 1.18 : 1;
    plaque.scale.set(PLAQUE_H * TAG_ASPECT * grow, PLAQUE_H * grow, 1);
    if (badge) {
      const s = badge.scale.x / BADGE.w + ((isLit ? 1 : 0) - badge.scale.x / BADGE.w) * 0.2;
      badge.scale.set(Math.max(0.001, BADGE.w * s), Math.max(0.001, BADGE.h * s), 1);
    }
  });
}
