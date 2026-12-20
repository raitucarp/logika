import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import { GOLD, INK } from "./cut-gauge-props";
import type { GaugeRig, NotchRig } from "./cut-gauge-scene";
import type * as THREE from "three";

export interface GaugeView {
  /** The water level in notch steps from the bottom notch (fractional; may lie outside the window). */
  readonly level: number;
  /** Index of the highest submerged notch in view (−1 when none is). */
  readonly top: number;
  readonly picked: number | null;
  readonly hovered: number | null;
}

/** How fast the water eases to its level, and label tints (cream paper): dry, submerged, pointed at. */
const EASE = 0.06;
const TINT = { dry: 0xffffff, wet: 0xb5ece2, hot: 0xffe08a };
/** A submerged notch's own colour. */
const WET_INK = 0x1f6f66;

const whenHot = () => ({ ink: GOLD, tint: TINT.hot });
const whenWet = () => ({ ink: WET_INK, tint: TINT.wet });
const otherwiseDry = () => ({ ink: INK, tint: TINT.dry });

function paintNotch(notch: NotchRig, index: number, isWet: boolean, view: GaugeView, isSettled: boolean) {
  const isHot = view.hovered === index || view.picked === index;
  const { ink, tint } = match({ isHot, isWet })
    .with({ isHot: true }, whenHot)
    .with({ isWet: true }, whenWet)
    .otherwise(otherwiseDry);
  notch.material.color.setHex(ink);
  notch.material.emissiveIntensity = isWet && !isHot ? 0.55 : 0;
  notch.bar.scale.set(isHot ? 1.6 : 1, isHot ? 1.5 : 1, 1);
  notch.label?.material.color.setHex(tint);
  notch.sub.visible = isSettled && index === view.top;
  notch.dry.visible = isSettled && index === view.top + 1;
}

/**
 * One frame: the water eases to its level (the keramba and hyacinth ride on it), the collar marks the cut, and each
 * notch is wet or dry. While the water moves a notch is wet when the sheet covers it; at rest the exact answer
 * decides, so a notch sitting right on a fraction level stays dry.
 */
export function stepGauge(rig: GaugeRig | null, view: GaugeView, elapsed: number) {
  if (!rig) return;
  const goal = view.level * rig.step;
  rig.waterY = rig.isPlaced ? rig.waterY + (goal - rig.waterY) * EASE : goal;
  rig.isPlaced = true;
  const isSettled = Math.abs(goal - rig.waterY) < 0.004;
  const shown = Math.max(-0.45, Math.min(rig.notches.length * rig.step + 0.2, rig.waterY));
  rig.water.position.y = shown;
  rig.collar.position.y = shown;
  rig.collar.scale.setScalar(1 + 0.05 * Math.sin(elapsed * 3));
  const setPositionY = ({ position }: THREE.Group, index: number) => {
    position.y = shown + 0.012 * Math.sin(elapsed * 1.6 + index);
  };
  forEach(rig.floats, setPositionY);
  const paintNotchForStepGauge = (notch: NotchRig, index: number) =>
    paintNotch(notch, index, isSettled ? index <= view.top : notch.y < rig.waterY, view, isSettled);
  forEach(rig.notches, paintNotchForStepGauge);
}
