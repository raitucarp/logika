import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE, washOf } from "./inks";
import { BalancedScale, EmptyContainers, PropertySieve } from "./spice-tray-parts";

const TRAY_WITH_SPICES = {
  tray: {
    points: "36,16 84,16 102,34 102,54 84,70 36,70 18,54 18,34",
    stroke: INK.gold,
    strokeWidth: "2.1",
    fill: washOf(INK.gold, 8),
  },
  cinnamon: {
    x: "34",
    y: "34",
    width: "20",
    height: "6",
    rx: "3",
    transform: "rotate(-22 44 37)",
    fill: INK.primary,
    stroke: NO_OUTLINE,
  },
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
  cinnamon: {
    x: "66",
    y: "42",
    width: "18",
    height: "6",
    rx: "3",
    transform: "rotate(18 75 45)",
    fill: INK.primary,
    stroke: NO_OUTLINE,
  },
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

const whenOne = () => <TrayWithSpices />;
const whenTwo = () => <SwappedSpices />;
const whenThree = () => <PropertySieve />;
const whenFour = () => <BalancedScale />;
const otherwiseEmptyContainers = () => <EmptyContainers />;

export const SpiceTrayDiagram = ({ stepNumber }: DiagramStepProps) =>
  match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .otherwise(otherwiseEmptyContainers);
