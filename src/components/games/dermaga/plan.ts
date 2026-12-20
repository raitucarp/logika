import { LANE_START, LANE_Z } from "./layout";

/**
 * The harbour's layout on every screen shape. The root turns 45° about the
 * vertical, so local x runs straight across the screen and local z straight
 * down it: a local point (x, y, z) shows at (x, E·y − C·z). From the bottom
 * up: the boat's label, the belt (squeezed; crates still take the same
 * seconds to cross it), and the warehouses in one row. The board listing
 * their signs lies above the row on tall screens and stands to its right on
 * wide ones. Sizes are world units (screen units for text); text shrinks by
 * the plan's factor `f` on large canvases.
 */
export const TURN = Math.PI / 4;
/** Screen drop per unit of local z, and screen rise per unit of height. */
export const SCREEN_DROP = 1 / Math.sqrt(3);
export const SCREEN_RISE = Math.sqrt(2 / 3);

export const PLAN = {
  left: -0.8,
  right: 7.4,
  squeeze: 0.58,
  /** Local x where the belt starts (LANE_START). */
  beltX: 0.55,
  boat: { x: -0.35, y: -0.28, z: 0.3, scale: 0.7 },
  /** Screen rise from the belt line to the warehouse fronts: room for the crates' numerals and label. */
  rise: 2.0,
  /** Screen height of a crate's label above the belt line (clear of the numerals of the crates beside it). */
  tag: 1.62,
  gap: 0.1,
  lineGap: 0.04,
  indent: 0.4,
  pad: 0.1,
  boatLabelY: -1.33,
  /** Wide screens: room between the harbour and the standing board, and where the board stands. */
  side: 0.5,
  standZ: -2.0,
  size: { sign: 0.48, tag: 0.48, boat: 0.49, badge: 0.48, numeral: 0.48 },
};

export interface Plan {
  readonly isWide: boolean;
  readonly count: number;
  /** Text factor (1 on phones). */
  readonly textFactor: number;
  /** Widest sign line at f = 1. */
  readonly longest: number;
}

/** Local z of the ground point shown at screen height `sy`. */
export const zAtScreen = (screenY: number) => -screenY / SCREEN_DROP;

/** Belt position (tiles from the boat) to local x. */
export const laneX = (x: number) => PLAN.beltX + (x - LANE_START) * PLAN.squeeze;

/** Keeps a label of `width` inside the harbour's width. */
export const insideX = (x: number, width: number) =>
  Math.min(Math.max(x, PLAN.left + width / 2), Math.max(PLAN.left + width / 2, PLAN.right - width / 2));

const DEPOT_WIDTH = 1.9;

/** Warehouse row: each one's x, the row's z and scale, and its screen top above the belt line. */
export function depotRow(count: number) {
  const cell = (PLAN.right - PLAN.left) / count;
  const scale = Math.min(1, (cell - 0.1) / DEPOT_WIDTH);
  return {
    scale,
    x: (index: number) => PLAN.left + cell * (index + 0.5),
    z: -PLAN.rise / SCREEN_DROP - 0.5 * scale,
    top: PLAN.rise + Math.max(2.4 * scale, 2.0 * scale + PLAN.size.badge / 2),
  };
}

/** The sign board: its left edge, width and screen bottom/top, and the screen height of line `j` (0 = top). */
export function board(plan: Plan) {
  const { textFactor, count, isWide, longest } = plan;
  const line = PLAN.size.sign * textFactor;
  const pitch = line + PLAN.lineGap;
  const height = (count - 1) * pitch + line + 2 * PLAN.pad;
  const bottom = isWide ? -SCREEN_DROP * PLAN.standZ : depotRow(count).top + PLAN.gap;
  return {
    x0: isWide ? PLAN.right + PLAN.side : PLAN.left - 0.1,
    width: isWide ? longest * textFactor + PLAN.indent + 2 * PLAN.pad : PLAN.right - PLAN.left + 0.2,
    bottom,
    top: bottom + height,
    lineY: (index: number) => bottom + height - PLAN.pad - line / 2 - index * pitch,
  };
}

/** Screen box of everything the player needs, for the camera. */
export function planBox(plan: Plan) {
  const { isWide: isCurrentlyWide, textFactor, count } = plan;
  const signBoard = board(plan);
  return {
    screenX0: PLAN.left,
    screenX1: isCurrentlyWide ? signBoard.x0 + signBoard.width : PLAN.right,
    screenY0: PLAN.boatLabelY - (PLAN.size.boat * textFactor) / 2,
    screenY1: Math.max(signBoard.top, depotRow(count).top),
  };
}

type Placement = { readonly position: [number, number, number]; readonly scale: [number, number, number] };

/** Carries the deck and belt (built along x at LANE_Z) onto the squeezed lane. */
export const pierPlacement: Placement = {
  position: [PLAN.beltX - LANE_START * PLAN.squeeze, 0, -LANE_Z],
  scale: [PLAN.squeeze, 1, 1],
};

/** Stretches the quay (built x −1.5…12.3, z −5.05…1.15) under the row and the sign board. */
export function shorePlacement(plan: Plan): Placement {
  const box = planBox(plan);
  const front = -1.85;
  const back = zAtScreen(box.screenY1 + 0.6);
  const screenX = (box.screenX1 - box.screenX0 + 1.2) / 13.8;
  const size = (front - back) / 6.2;
  return { position: [box.screenX0 - 0.6 + 1.5 * screenX, 0, front - 1.15 * size], scale: [screenX, 1, size] };
}
