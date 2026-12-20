import { forEach, map, min } from "lodash-es";
import type { StraitRig, StraitBoatRig, StraitBerthRig } from "./schroeder-bernstein-strait-scene";
import type * as THREE from "three";

export interface StraitView {
  /** Whether both fleets have set out across the strait (false: every boat sails home). */
  readonly hasSailed: boolean;
  /** The clicked berth ("side:slot"), lit like a hovered one. */
  readonly picked: string | null;
}

/** Seconds a crossing takes, and how a boat eases in and out of it. */
const CROSS = 2.6;
const ease = (progress: number) => progress * progress * (3 - 2 * progress);
const clamp01 = (progress: number) => Math.max(0, Math.min(1, progress));
/** How much a hovered (or picked) berth label grows. */
export const HOVER_GROW = 1.18;

const measureTravelProgress = ({ progress, delay }: StraitBoatRig) => progress - delay / CROSS;

/**
 * One frame of the strait: the boats move along their routes (out when sailed, home otherwise), the dashed routes
 * appear, the buoys and faint boats rise once everyone has arrived, the berth under the pointer glows, and the
 * star turns, shining fully when both fleets lie moored one-to-one across the strait.
 */
export function stepStrait(rig: StraitRig | null, view: StraitView, hover: string | null, elapsed: number) {
  if (!rig) return;
  const deltaTime = Math.min(0.05, Math.max(0, elapsed - rig.last));
  rig.last = elapsed;
  const sailBoat = (boat: StraitBoatRig, index: number) => {
    const goal = view.hasSailed ? 1 + boat.delay / CROSS : 0;
    boat.progress =
      boat.progress + Math.sign(goal - boat.progress) * Math.min(Math.abs(goal - boat.progress), deltaTime / CROSS);
    const easedProgress = ease(clamp01(boat.progress - boat.delay / CROSS));
    const at = boat.curve.getPoint(easedProgress);
    boat.group.position.set(at.x, Math.sin(elapsed * 2.2 + index) * 0.012, at.z);
    boat.group.rotation.z = Math.sin(elapsed * 1.7 + index * 0.7) * 0.04;
    boat.line.material.opacity = 0.9 * clamp01(easedProgress * 3);
  };

  forEach(rig.boats, sailBoat);

  const arrived = view.hasSailed ? ease(clamp01((min(map(rig.boats, measureTravelProgress)) ?? 1) * 1.2 - 0.2)) : 0;
  const raiseMark = ({ scale, position }: THREE.Group, index: number) => {
    const markScale = Math.max(0.001, arrived);
    scale.setScalar(markScale);
    position.y = Math.sin(elapsed * 2 + index) * 0.015;
  };
  forEach(rig.marks, raiseMark);
  const lightBerth = ({ key, plank }: StraitBerthRig) => {
    const isLit = key === hover || key === view.picked;
    plank.emissiveIntensity += ((isLit ? 0.85 : 0) - plank.emissiveIntensity) * 0.2;
  };

  forEach(rig.berths, lightBerth);

  rig.star.group.rotation.y = elapsed * 0.6;
  rig.star.gold.emissiveIntensity = 1 + arrived * 1.4 + Math.sin(elapsed * 3) * 0.15;
  rig.star.halo.scale.setScalar(1 + arrived * 0.8 + Math.sin(elapsed * 2) * 0.06);
}
