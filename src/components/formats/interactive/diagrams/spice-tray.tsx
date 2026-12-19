import React from "react";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";

const TRAY_WITH_SPICES = {
  tray: {
    points: "36,16 84,16 102,34 102,54 84,70 36,70 18,54 18,34",
    stroke: INK.gold,
    strokeWidth: "2.1",
    fill: washOf(INK.gold, 8),
  },
  cinnamon: { x: "34", y: "34", width: "20", height: "6", rx: "3", transform: "rotate(-22 44 37)", fill: INK.primary, stroke: NO_OUTLINE },
  nutmeg: { cx: "72", cy: "36", r: "6", fill: INK.secondary, stroke: NO_OUTLINE },
  starAnise: {
    d: "M58 50 L62 56 L68 54 L64 60 L66 66 L60 62 L54 66 L56 60 L52 54 L58 56 Z",
    fill: INK.gold,
    stroke: NO_OUTLINE,
  },
} as const;

const TrayWithSpices = () => (
  <>
    <polygon {...TRAY_WITH_SPICES.tray} />
    <rect {...TRAY_WITH_SPICES.cinnamon} />
    <circle {...TRAY_WITH_SPICES.nutmeg} />
    <path {...TRAY_WITH_SPICES.starAnise} />
  </>
);

const SWAPPED_SPICES = {
  plate: { cx: "60", cy: "46", rx: "42", ry: "24", stroke: INK.gold, strokeWidth: "1.8" },
  nutmeg: { cx: "40", cy: "48", r: "6", fill: INK.secondary, stroke: NO_OUTLINE },
  cinnamon: { x: "66", y: "42", width: "18", height: "6", rx: "3", transform: "rotate(18 75 45)", fill: INK.primary, stroke: NO_OUTLINE },
  swapArc: { d: "M44 35 Q60 22 76 35", stroke: INK.soft, strokeWidth: "1.5", strokeDasharray: "3 2" },
  swapArrowhead: { d: "M73 31 L77 35 L72 37", stroke: INK.soft, strokeWidth: "1.5" },
  duplicate: { cx: "60", cy: "56", r: "4", stroke: INK.primary, strokeDasharray: "2 2" },
  duplicateStrike: { x1: "55", y1: "61", x2: "65", y2: "51", stroke: INK.primary, strokeWidth: "1.4" },
} as const;

/** Swapping spices or adding one again leaves the plate the same. */
const SwappedSpices = () => (
  <>
    <ellipse {...SWAPPED_SPICES.plate} />
    <circle {...SWAPPED_SPICES.nutmeg} />
    <rect {...SWAPPED_SPICES.cinnamon} />
    <path {...SWAPPED_SPICES.swapArc} />
    <path {...SWAPPED_SPICES.swapArrowhead} />
    <circle {...SWAPPED_SPICES.duplicate} />
    <line {...SWAPPED_SPICES.duplicateStrike} />
  </>
);

const SIEVE = {
  rim: { cx: "54", cy: "42", r: "24", stroke: INK.gold, strokeWidth: "2.2" },
  mesh: { d: "M36 34 H72 M32 42 H76 M36 50 H72 M46 22 V62 M54 19 V65 M62 22 V62", stroke: INK.border, strokeWidth: "1" },
  firstKept: { cx: "46", cy: "38", r: "4.5", fill: INK.primary, stroke: NO_OUTLINE },
  secondKept: { cx: "60", cy: "46", r: "4.5", fill: INK.secondary, stroke: NO_OUTLINE },
  leftOut: { cx: "96", cy: "42", r: "4", stroke: INK.muted, strokeDasharray: "2 2" },
} as const;

/** A property as a sieve: what passes is in, the rest stays outside. */
const PropertySieve = () => (
  <>
    <circle {...SIEVE.rim} />
    <path {...SIEVE.mesh} />
    <circle {...SIEVE.firstKept} />
    <circle {...SIEVE.secondKept} />
    <circle {...SIEVE.leftOut} />
  </>
);

const SCALE = {
  post: { x1: "60", y1: "16", x2: "60", y2: "68", stroke: INK.gold, strokeWidth: "2.2" },
  foot: { x: "44", y: "68", width: "32", height: "5", rx: "2.5", fill: INK.strong, stroke: NO_OUTLINE },
  beam: { x1: "26", y1: "26", x2: "94", y2: "26", stroke: INK.gold, strokeWidth: "2.2" },
  leftPan: { d: "M26 26 L18 48 M26 26 L34 48 M15 48 Q26 58 37 48 Z", stroke: INK.primary, strokeWidth: "1.6" },
  rightPan: { d: "M94 26 L86 48 M94 26 L102 48 M83 48 Q94 58 105 48 Z", stroke: INK.secondary, strokeWidth: "1.6" },
  bothWays: { d: "M46 15 H74 M50 12 L45 15 L50 18 M70 12 L75 15 L70 18", stroke: INK.secondary, strokeWidth: "1.4" },
} as const;

/** Equality as a level scale: each side contains the other. */
const BalancedScale = () => (
  <>
    <line {...SCALE.post} />
    <rect {...SCALE.foot} />
    <line {...SCALE.beam} />
    <path {...SCALE.leftPan} />
    <path {...SCALE.rightPan} />
    <path {...SCALE.bothWays} />
  </>
);

const EMPTY_CONTAINERS = {
  bowl: { d: "M18 38 Q20 62 38 62 Q56 62 58 38 Z", stroke: INK.primary, strokeWidth: "2" },
  bowlRim: { cx: "38", cy: "38", rx: "20", ry: "5", stroke: INK.primary, strokeWidth: "1.6" },
  box: { x: "68", y: "38", width: "34", height: "22", rx: "4", stroke: INK.secondary, strokeWidth: "2", strokeDasharray: "3 2" },
  boxLid: { x1: "68", y1: "46", x2: "102", y2: "46", stroke: INK.secondary, strokeWidth: "1" },
  equation: { x: "60", y: "25", textAnchor: "middle", fill: INK.gold, fontSize: "13", fontWeight: "bold", stroke: NO_OUTLINE },
} as const;

/** Two empty containers hold the same set. */
const EmptyContainers = () => (
  <>
    <path {...EMPTY_CONTAINERS.bowl} />
    <ellipse {...EMPTY_CONTAINERS.bowlRim} />
    <rect {...EMPTY_CONTAINERS.box} />
    <line {...EMPTY_CONTAINERS.boxLid} />
    <text {...EMPTY_CONTAINERS.equation}>
      ∅ = ∅
    </text>
  </>
);

export const SpiceTrayDiagram = ({ stepNumber }: DiagramStepProps) =>
  match(stepNumber)
    .with(1, () => <TrayWithSpices />)
    .with(2, () => <SwappedSpices />)
    .with(3, () => <PropertySieve />)
    .with(4, () => <BalancedScale />)
    .otherwise(() => <EmptyContainers />);
