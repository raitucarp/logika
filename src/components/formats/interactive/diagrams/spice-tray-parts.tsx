import { INK, NO_OUTLINE } from "./inks";

const SIEVE = {
  rim: { cx: "54", cy: "42", r: "24", stroke: INK.gold, strokeWidth: "2.2" },
  mesh: {
    d: "M36 34 H72 M32 42 H76 M36 50 H72 M46 22 V62 M54 19 V65 M62 22 V62",
    stroke: INK.border,
    strokeWidth: "1",
  },
  firstKept: { cx: "46", cy: "38", r: "4.5", fill: INK.primary, stroke: NO_OUTLINE },
  secondKept: { cx: "60", cy: "46", r: "4.5", fill: INK.secondary, stroke: NO_OUTLINE },
  leftOut: { cx: "96", cy: "42", r: "4", stroke: INK.muted, strokeDasharray: "2 2" },
} as const;

/** A property as a sieve: what passes is in, the rest stays outside. */
export const PropertySieve = () => (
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
export const BalancedScale = () => (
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
  box: {
    x: "68",
    y: "38",
    width: "34",
    height: "22",
    rx: "4",
    stroke: INK.secondary,
    strokeWidth: "2",
    strokeDasharray: "3 2",
  },
  boxLid: { x1: "68", y1: "46", x2: "102", y2: "46", stroke: INK.secondary, strokeWidth: "1" },
  equation: {
    x: "60",
    y: "25",
    textAnchor: "middle",
    fill: INK.gold,
    fontSize: "13",
    fontWeight: "bold",
    stroke: NO_OUTLINE,
  },
} as const;

/** Two empty containers hold the same set. */
export const EmptyContainers = () => (
  <>
    <path {...EMPTY_CONTAINERS.bowl} />
    <ellipse {...EMPTY_CONTAINERS.bowlRim} />
    <rect {...EMPTY_CONTAINERS.box} />
    <line {...EMPTY_CONTAINERS.boxLid} />
    <text {...EMPTY_CONTAINERS.equation}>∅ = ∅</text>
  </>
);
