import { reduce, replace, toPairs } from "lodash-es";

/** A floor of side m with two panels of side n laid in opposite corners. */
export interface Squares {
  readonly floorSide: number;
  readonly panelSide: number;
  /** Side of the overlap, 2n − m, and of each uncovered corner, m − n. */
  readonly overlapSide: number;
  readonly cornerSide: number;
  readonly floorArea: number;
  readonly panelsArea: number;
  readonly overlapArea: number;
  readonly cornersArea: number;
  /** m² − 2n²; it always equals −(p² − 2q²). */
  readonly gap: number;
  /** The panels fit (n < m) and overlap (2n > m). */
  readonly isFitting: boolean;
  readonly isOverlapping: boolean;
}

/** Everything Tennenbaum's picture shows for the floor m and panels n. */
export function squares(floorSide: number, panelSide: number): Squares {
  const numerator = 2 * panelSide - floorSide;
  const denominator = floorSide - panelSide;
  return {
    floorSide,
    panelSide,
    overlapSide: numerator,
    cornerSide: denominator,
    floorArea: floorSide * floorSide,
    panelsArea: 2 * panelSide * panelSide,
    overlapArea: numerator * numerator,
    cornersArea: 2 * denominator * denominator,
    gap: floorSide * floorSide - 2 * panelSide * panelSide,
    isFitting: panelSide < floorSide,
    isOverlapping: panelSide < floorSide && 2 * panelSide > floorSide,
  };
}

/** Tennenbaum's step: the overlap becomes the new floor, an uncovered corner the new panel. */
export const descend = (floorSide: number, panelSide: number) => ({
  floorSide: 2 * panelSide - floorSide,
  panelSide: floorSide - panelSide,
});

/** One more step is possible when the new floor has panels that still fit and overlap, with q ≥ 1. */
export const canDescend = (floorSide: number, panelSide: number) => squares(floorSide, panelSide).isOverlapping;

/** The whole descent from (m, n): every pair down to the one where it must stop (at most `limit` steps). */
export const descent = (
  floorSide: number,
  panelSide: number,
  limit = 40
): { floorSide: number; panelSide: number }[] =>
  canDescend(floorSide, panelSide) && limit > 0
    ? [{ floorSide, panelSide }, ...descent(2 * panelSide - floorSide, floorSide - panelSide, limit - 1)]
    : [{ floorSide, panelSide }];

/** The parity argument for the floor m: odd m cannot have m² = 2n²; even m = 2r forces n² = 2r². */
export const parity = (floorSide: number) => ({
  isOdd: floorSide % 2 === 1,
  r: Math.floor(floorSide / 2),
  rr2: 2 * Math.floor(floorSide / 2) ** 2,
});

const fillPlaceholder = (accumulator: string, [slotName, slotValue]: [string, string | number]) =>
  replace(accumulator, new RegExp(`\\{\\{${slotName}\\}\\}`, "g"), String(slotValue));

/** Fills `{{slot}}` placeholders. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), fillPlaceholder, template);

/** A whole number with a true minus sign. */
export const signed = (number: number | bigint) => (number < 0 ? `−${String(-number)}` : String(number));

/** Template slots of a square picture. */
export const squareSlots = (squares: Squares) => ({
  m: squares.floorSide,
  n: squares.panelSide,
  p: squares.overlapSide,
  q: squares.cornerSide,
  mm: squares.floorArea,
  nn2: squares.panelsArea,
  pp: squares.overlapArea,
  qq2: squares.cornersArea,
  gap: signed(squares.gap),
  flip: signed(-squares.gap),
  size: Math.abs(squares.gap),
  nn: squares.panelSide * squares.panelSide,
  qq: squares.cornerSide * squares.cornerSide,
});

/** The largest a with a² < 2d²: the last ruler mark a/d short of the diagonal of a panel of side 1. */
export const floorSquareRoot2 = (denominator: number) => {
  const SQUARE_ROOT_OF_TWO = Math.floor(denominator * Math.SQRT2);
  const isShort = (numerator: number) => numerator * numerator < 2 * denominator * denominator;
  if (!isShort(SQUARE_ROOT_OF_TWO)) return SQUARE_ROOT_OF_TWO - 1;
  return isShort(SQUARE_ROOT_OF_TWO + 1) ? SQUARE_ROOT_OF_TWO + 1 : SQUARE_ROOT_OF_TWO;
};

/** Template slots of a ruler marked every 1/d: the marks a/d and b/d = (a + 1)/d either side of the diagonal. */
export const rulerSlots = (denominator: number) => {
  const numerator = floorSquareRoot2(denominator);
  return {
    d: denominator,
    a: numerator,
    b: numerator + 1,
    aa: numerator * numerator,
    bb: (numerator + 1) * (numerator + 1),
    dd2: 2 * denominator * denominator,
  };
};
