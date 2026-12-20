import { constant, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { BenchRig, GlassRig, TrayRig } from "./rational-bench-scene";
import type * as THREE from "three";

/** What the bench shows this frame: grouped or not, the clicked glass, and the glass under the pointer. */
export interface BenchView {
  readonly isSorted: boolean;
  readonly picked: number | null;
  readonly hovered: number | null;
}

const EASE = 0.14;
const ease = (from: number, to: number) => from + (to - from) * EASE;

/**
 * One frame of the bench: glasses glide between the bench rows and their trays, trays fade in when grouped,
 * the glasses of the clicked glass's class get a gold ring, and the hovered glass lifts a little.
 */
export function stepBench(rig: BenchRig | null, view: BenchView, elapsed: number) {
  if (!rig) return;
  const pickedKey = view.picked === null ? null : rig.layout.spots[view.picked]?.key;
  const glideGlass = (glass: GlassRig, index: number) => {
    const spot = rig.layout.spots[index];
    const to = view.isSorted ? spot.tray : spot.home;
    glass.group.position.x = ease(glass.group.position.x, to.x);
    glass.group.position.z = ease(glass.group.position.z, to.z);
    const isInClass = pickedKey !== null && spot.key === pickedKey;
    const isHovered = view.hovered === index;
    const glowGoal = match({ isInClass, isHovered })
      .with({ isInClass: true }, constant(1))
      .with({ isHovered: true }, constant(0.7))
      .otherwise(constant(0));
    glass.glow = ease(glass.glow, glowGoal);
    glass.ring.material.opacity = glass.glow * (view.picked === index ? 1 : 0.75);
    glass.body.scale.setScalar(ease(glass.body.scale.x, isHovered ? 1.08 : 1));
    glass.tea.emissiveIntensity = 0.12 + (isInClass ? 0.14 + 0.06 * Math.sin(elapsed * 4) : 0);
  };

  forEach(rig.glasses, glideGlass);
  const fadeTray = (tray: TrayRig) => {
    tray.shown = ease(tray.shown, view.isSorted ? 1 : 0);
    tray.group.visible = tray.shown > 0.02;
    tray.label.visible = tray.shown > 0.6;
    const setMaterialOpacity = (material: THREE.MeshStandardMaterial) => {
      material.opacity = tray.shown;
    };
    forEach(tray.materials, setMaterialOpacity);
  };

  forEach(rig.trays, fadeTray);
}
