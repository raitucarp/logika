import { LANE_START, LANE_Z } from "./layout";

/**
 * Portrait harbour, for canvases narrower than 1.1 : 1. The root turns 45°
 * about the vertical, so local x runs straight across the screen and local z
 * straight down it: a local point (x, y, z) shows at (x, E·y − C·z). From the
 * bottom up: the boat's label, the belt (squeezed to the narrow width; crates
 * still take the same seconds to cross it), the warehouses in one row, and a
 * board listing their signs. Sizes are world units (screen units for text).
 */
export const TURN = Math.PI / 4;
/** Screen drop per unit of local z, and screen rise per unit of height. */
export const C = 1 / Math.sqrt(3);
export const E = Math.sqrt(2 / 3);

export const TALL = {
  left: -0.8,
  right: 7.4,
  squeeze: 0.58,
  /** Local x where the belt starts (LANE_START). */
  beltX: 0.55,
  boat: { x: -0.35, y: -0.28, z: 0.3, scale: 0.7 },
  /** Screen rise from the belt line to the warehouse fronts: room for the crates' numerals and label. */
  rise: 2.0,
  /** Screen height of a crate's label above the belt line (clear of the numerals of the crates beside it). */
  tag: 1.6,
  gap: 0.1,
  pitch: 0.52,
  indent: 0.4,
  pad: 0.1,
  boatLabelY: -1.33,
  size: { sign: 0.48, tag: 0.48, boat: 0.49, badge: 0.48, numeral: 0.44 },
};

/** Local z of the ground point shown at screen height `sy`. */
export const zAtScreen = (sy: number) => -sy / C;

/** Belt position (tiles from the boat, as in the landscape harbour) to local x. */
export const tallLaneX = (x: number) => TALL.beltX + (x - LANE_START) * TALL.squeeze;

/** Keeps a label of `width` inside the harbour's width. */
export const insideX = (x: number, width: number) =>
  Math.min(Math.max(x, TALL.left + width / 2), Math.max(TALL.left + width / 2, TALL.right - width / 2));

const DEPOT_W = 1.9;

/** Warehouse row: each one's x, the row's z and scale, and its screen top above the belt line. */
export function depotRow(count: number) {
  const cell = (TALL.right - TALL.left) / count;
  const scale = Math.min(1, (cell - 0.1) / DEPOT_W);
  return {
    scale,
    x: (i: number) => TALL.left + cell * (i + 0.5),
    z: -TALL.rise / C - 0.5 * scale,
    top: TALL.rise + Math.max(2.4 * scale, 2.0 * scale + TALL.size.badge / 2),
  };
}

/** The sign board above the row: screen heights of its lines (0 = top) and its edges. */
export function legend(count: number) {
  const bottom = depotRow(count).top + TALL.gap + TALL.pad;
  const top = bottom + (count - 1) * TALL.pitch + TALL.size.sign;
  return { bottom, top, lineY: (j: number) => top - TALL.size.sign / 2 - j * TALL.pitch };
}

/** Screen box of everything the player needs, for the camera. */
export const tallBox = (count: number) => ({
  sx0: TALL.left,
  sx1: TALL.right,
  sy0: TALL.boatLabelY - TALL.size.boat / 2,
  sy1: legend(count).top + TALL.pad,
});

type Placement = { position: [number, number, number]; scale: [number, number, number] };

/** Carries the landscape deck and belt (built along x at LANE_Z) onto the squeezed portrait lane. */
export const tallPier: Placement = {
  position: [TALL.beltX - LANE_START * TALL.squeeze, 0, -LANE_Z],
  scale: [TALL.squeeze, 1, 1],
};

/** Stretches the landscape quay (x −1.5…12.3, z −5.05…1.15) under the row and the sign board. */
export function tallShore(count: number): Placement {
  const front = -1.85;
  const back = zAtScreen(legend(count).top + 0.6);
  const sx = (TALL.right - TALL.left + 1.2) / 13.8;
  const sz = (front - back) / 6.2;
  return { position: [TALL.left - 0.6 + 1.5 * sx, 0, front - 1.15 * sz], scale: [sx, 1, sz] };
}
