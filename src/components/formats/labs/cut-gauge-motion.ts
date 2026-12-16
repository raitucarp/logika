import type * as THREE from "three";
import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import { GOLD, INK } from "./cut-gauge-props";
import type { GaugeRig, NotchRig } from "./cut-gauge-scene";

export interface GaugeView {
  /** The water level in notch steps from the bottom notch (fractional; may lie outside the window). */
  level: number;
  /** Index of the highest submerged notch in view (−1 when none is). */
  top: number;
  picked: number | null;
  hovered: number | null;
}

/** How fast the water eases to its level, and label tints (cream paper): dry, submerged, pointed at. */
const EASE = 0.06;
const TINT = { dry: 0xffffff, wet: 0xb5ece2, hot: 0xffe08a };

function paintNotch(nt: NotchRig, i: number, wet: boolean, view: GaugeView, settled: boolean) {
  const hot = view.hovered === i || view.picked === i;
  nt.mat.color.setHex(hot ? GOLD : wet ? 0x1f6f66 : INK);
  nt.mat.emissiveIntensity = wet && !hot ? 0.55 : 0;
  nt.bar.scale.set(hot ? 1.6 : 1, hot ? 1.5 : 1, 1);
  const tint = match({ hot, wet })
    .with({ hot: true }, () => TINT.hot)
    .with({ wet: true }, () => TINT.wet)
    .otherwise(() => TINT.dry);
  if (nt.label) (nt.label.material as THREE.SpriteMaterial).color.setHex(tint);
  nt.sub.visible = settled && i === view.top;
  nt.dry.visible = settled && i === view.top + 1;
}

/**
 * One frame: the water eases to its level (the keramba and hyacinth ride on it), the collar marks the cut, and each
 * notch is wet or dry. While the water moves a notch is wet when the sheet covers it; at rest the exact answer
 * decides, so a notch sitting right on a fraction level stays dry.
 */
export function stepGauge(rig: GaugeRig | null, view: GaugeView, elapsed: number) {
  if (!rig) return;
  const goal = view.level * rig.step;
  rig.waterY = rig.placed ? rig.waterY + (goal - rig.waterY) * EASE : goal;
  rig.placed = true;
  const settled = Math.abs(goal - rig.waterY) < 0.004;
  const shown = Math.max(-0.45, Math.min(rig.notches.length * rig.step + 0.2, rig.waterY));
  rig.water.position.y = shown;
  rig.collar.position.y = shown;
  rig.collar.scale.setScalar(1 + 0.05 * Math.sin(elapsed * 3));
  forEach(rig.floats, (f, k) => {
    f.position.y = shown + 0.012 * Math.sin(elapsed * 1.6 + k);
  });
  forEach(rig.notches, (nt, i) => paintNotch(nt, i, settled ? i <= view.top : nt.y < rig.waterY, view, settled));
}
