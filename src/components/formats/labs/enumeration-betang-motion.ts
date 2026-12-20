import { find, findLast, forEach } from "lodash-es";
import { GAP, RUN_Z } from "./enumeration-betang-props";
import { BADGE_HEIGHT, PLAQUE_HEIGHT, type BetangRig } from "./enumeration-betang-scene";
import { TAG_ASPECT } from "./enumeration-betang-tags";
import type { BetangLeg } from "./enumeration-betang-path";
import type * as THREE from "three";
import type { DoorRig } from "./enumeration-betang-scene";

export interface BetangView {
  /** A new id restarts the run from the staircase; 0 means Tingang waits at the stair head. */
  readonly runId: number;
}

/** What the pointer is over: a door number, or null. Read each frame from a ref, never from React state. */
export interface BetangHover {
  door: number | null;
}

const ease = (progress: number) => (progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2);
const HOP = 0.1;
const BADGE = { width: BADGE_HEIGHT * TAG_ASPECT, height: BADGE_HEIGHT };

/** Where Tingang is at time t of the run (door units), whether he is moving, and his heading (+1 right, −1 left). */
function runnerAt(rig: BetangRig, runTime: number) {
  const isCurrentLeg = ({ start, duration }: BetangLeg) => runTime >= start && runTime < start + duration;
  const leg = find(rig.timeline, isCurrentLeg);
  if (leg) {
    const progress = (runTime - leg.start) / leg.duration;
    const far = Math.abs(leg.to - leg.from);
    return {
      x: leg.from + (leg.to - leg.from) * ease(progress),
      lift: Math.sin(Math.PI * progress) * HOP * Math.min(1, far / 2),
      isMoving: far > 0,
      direction: Math.sign(leg.to - leg.from) || 1,
    };
  }
  const isFinishedLeg = ({ start, duration }: BetangLeg) => runTime >= start + duration;
  const done = findLast(rig.timeline, isFinishedLeg);
  return { x: done ? done.to : 0, lift: 0, isMoving: false, direction: 1 };
}

/** One frame of the roll call: Tingang runs and hops between doors, each knocked door lights its lamp and shows its turn; the door under the pointer glows. */
export function stepBetang(rig: BetangRig | null, view: BetangView, hover: BetangHover, elapsed: number) {
  if (!rig) return;
  if (view.runId !== rig.lastRun) {
    rig.lastRun = view.runId;
    rig.startAt = elapsed;
  }
  const runTime = view.runId === 0 ? -1 : elapsed - rig.startAt;
  const me = runTime < 0 ? { x: 0, lift: 0, isMoving: false, direction: 1 } : runnerAt(rig, runTime);

  rig.runner.position.set(me.x * GAP, me.lift, RUN_Z + (runTime < 0 ? 0.25 : 0));
  const facing = me.isMoving ? Math.sign(me.direction) * (Math.PI / 2) : 0;
  rig.runner.rotation.y += (facing - rig.runner.rotation.y) * 0.25;
  const setRotationX = ({ rotation }: THREE.Group, index: number) => {
    rotation.x = me.isMoving ? Math.sin(elapsed * 16 + index * Math.PI) * 0.6 : rotation.x * 0.8;
  };
  forEach(rig.legs, setRotationX);
  const animateDoor = ({ x, lampMaterial, leafMaterial, plaque, badge }: DoorRig) => {
    const at = rig.arrivals[String(x)];
    const isLit = runTime >= 0 && at !== undefined && runTime >= at;
    const knock = isLit && runTime - at < 0.35 ? 1.5 : 0;
    lampMaterial.emissiveIntensity += ((isLit ? 2.2 + knock : 0.05) - lampMaterial.emissiveIntensity) * 0.2;
    const isHovered = hover.door === x;
    leafMaterial.emissiveIntensity += ((isHovered ? 0.55 : 0) - leafMaterial.emissiveIntensity) * 0.25;
    const grow = isHovered ? 1.18 : 1;
    plaque.scale.set(PLAQUE_HEIGHT * TAG_ASPECT * grow, PLAQUE_HEIGHT * grow, 1);
    if (badge) {
      const badgeScale = badge.scale.x / BADGE.width + ((isLit ? 1 : 0) - badge.scale.x / BADGE.width) * 0.2;
      badge.scale.set(Math.max(0.001, BADGE.width * badgeScale), Math.max(0.001, BADGE.height * badgeScale), 1);
    }
  };

  forEach(rig.doors, animateDoor);
}
