import type * as THREE from "three";
import { forEach, map, min } from "lodash-es";
import type { StraitRig } from "./sbn-strait-scene";

export interface StraitView {
  /** Whether both fleets have set out across the strait (false: every boat sails home). */
  sailed: boolean;
  /** The clicked berth ("side:slot"), lit like a hovered one. */
  picked: string | null;
}

/** Seconds a crossing takes, and how a boat eases in and out of it. */
const CROSS = 2.6;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
/** How much a hovered (or picked) berth label grows. */
export const HOVER_GROW = 1.18;

/**
 * One frame of the strait: the boats move along their routes (out when sailed, home otherwise), the dashed routes
 * appear, the buoys and faint boats rise once everyone has arrived, the berth under the pointer glows, and the
 * star turns, shining fully when both fleets lie moored one-to-one across the strait.
 */
export function stepStrait(rig: StraitRig | null, view: StraitView, hover: string | null, elapsed: number) {
  if (!rig) return;
  const dt = Math.min(0.05, Math.max(0, elapsed - rig.last));
  rig.last = elapsed;

  forEach(rig.boats, (b, i) => {
    const goal = view.sailed ? 1 + b.delay / CROSS : 0;
    b.p = b.p + Math.sign(goal - b.p) * Math.min(Math.abs(goal - b.p), dt / CROSS);
    const t = ease(clamp01(b.p - b.delay / CROSS));
    const at = b.curve.getPoint(t);
    b.group.position.set(at.x, Math.sin(elapsed * 2.2 + i) * 0.012, at.z);
    b.group.rotation.z = Math.sin(elapsed * 1.7 + i * 0.7) * 0.04;
    (b.line.material as THREE.LineDashedMaterial).opacity = 0.9 * clamp01(t * 3);
  });

  const arrived = view.sailed ? ease(clamp01((min(map(rig.boats, (b) => b.p - b.delay / CROSS)) ?? 1) * 1.2 - 0.2)) : 0;
  forEach(rig.marks, (m, i) => {
    const s = Math.max(0.001, arrived);
    m.scale.setScalar(s);
    m.position.y = Math.sin(elapsed * 2 + i) * 0.015;
  });

  forEach(rig.berths, (b) => {
    const lit = b.key === hover || b.key === view.picked;
    b.plank.emissiveIntensity += ((lit ? 0.85 : 0) - b.plank.emissiveIntensity) * 0.2;
  });

  rig.star.group.rotation.y = elapsed * 0.6;
  rig.star.gold.emissiveIntensity = 1 + arrived * 1.4 + Math.sin(elapsed * 3) * 0.15;
  rig.star.halo.scale.setScalar(1 + arrived * 0.8 + Math.sin(elapsed * 2) * 0.06);
}
