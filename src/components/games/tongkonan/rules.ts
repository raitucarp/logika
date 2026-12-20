import { constant, includes, sumBy } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Pure rules of the floor. Ambe Tandi claims the diagonal of a unit panel
 * is m/n. Then a floor of m×m tiles should hold exactly two panels of n×n
 * tiles (m² = 2n²). Laid in opposite corners, the two panels overlap in a
 * middle square of side 2n − m and leave two bare corner squares of side
 * m − n; overlap − bare = 2n² − m², so the claim is exact only if the
 * overlap equals the two bare corners. Cutting the overlap out as a new
 * floor and a bare corner as a new panel gives the claim (2n − m)/(m − n)
 * with the same mismatch: an exact claim would give a smaller exact claim
 * forever (Tennenbaum). Tile coordinates: u across (0 at the left edge),
 * v in depth (0 at the back edge).
 */

/** Corners: 0 back-left, 1 back-right, 2 front-right, 3 front-left. */
export type Corner = 0 | 1 | 2 | 3;
export const CORNERS: Corner[] = [0, 1, 2, 3];
export const opposite = (corner: Corner): Corner => CORNERS[(corner + 2) % 4];
export const isLeft = (corner: Corner) => corner === 0 || corner === 3;
export const isBack = (corner: Corner) => corner === 0 || corner === 1;

export interface Claim {
  readonly floorSide: number;
  readonly panelSide: number;
}

export function parseClaim(id: string): Claim {
  const [floorSide, panelSide] = id.split("/").map(Number);
  return { floorSide, panelSide };
}

export const overlapSide = ({ floorSide, panelSide }: Claim) => 2 * panelSide - floorSide;
export const bareSide = ({ floorSide, panelSide }: Claim) => floorSide - panelSide;
export const overlapArea = (claim: Claim) => overlapSide(claim) ** 2;
/** Both bare corners together. */
export const bareArea = (claim: Claim) => 2 * bareSide(claim) ** 2;

/** "more": the overlap is larger (the claim is too short); "less": the bare corners are larger (too long). */
export type Verdict = "more" | "same" | "less";
export const VERDICTS: Verdict[] = ["more", "same", "less"];

const whenAreaDifferenceAboveZero = () => "more" as const;
const whenAreaDifferenceBelowZero = () => "less" as const;
const otherwiseSame = () => "same" as const;
export function verdictOf(claim: Claim): Verdict {
  const areaDifference = overlapArea(claim) - bareArea(claim);
  return match(areaDifference)
    .when(constant(areaDifference > 0), whenAreaDifferenceAboveZero)
    .when(constant(areaDifference < 0), whenAreaDifferenceBelowZero)
    .otherwise(otherwiseSame);
}

/** The cut: the overlap square becomes the floor, a bare corner the panel. */
export const nextClaim = (claim: Claim): Claim => ({ floorSide: overlapSide(claim), panelSide: bareSide(claim) });

/** The descent stops when the panel is as large as the floor (no bare corner is left). */
export const atBottom = ({ floorSide, panelSide }: Claim) => floorSide === panelSide;

/** Number of cuts from a claim down to the bottom. */
export const cutsToBottom = (claim: Claim, limit = 30): number =>
  atBottom(claim) || limit <= 0 ? 0 : 1 + cutsToBottom(nextClaim(claim), limit - 1);

/** The corner whose quarter holds a tile point. */
export const quadrant = (tileX: number, tileZ: number, floorSide: number): Corner => {
  const isLeft = tileX < floorSide / 2;
  const isBack = tileZ < floorSide / 2;
  const whenBack = () => (isLeft ? 0 : 1);
  return match(isBack)
    .returnType<Corner>()
    .when(constant(isBack), whenBack)
    .when(constant(isLeft), constant(3))
    .otherwise(constant(2));
};

/** Does a panel in corner `c` cover the tile point? */
export const covers = ({ floorSide, panelSide }: Claim, corner: Corner, tileX: number, tileZ: number) =>
  (isLeft(corner) ? tileX < panelSide : tileX > floorSide - panelSide) &&
  (isBack(corner) ? tileZ < panelSide : tileZ > floorSide - panelSide);

export type Region =
  | { readonly kind: "overlap" }
  | { readonly kind: "bare"; readonly corner: Corner }
  | { readonly kind: "single" }
  | { readonly kind: "out" };

const whenCountAboveTwo = (): Region => ({ kind: "overlap" });
const otherwiseSingle = (): Region => ({ kind: "single" });

/** What lies under a tile point once panels are laid: covered twice, bare, or covered once. */
export function regionAt(claim: Claim, placed: Corner[], tileX: number, tileZ: number): Region {
  const { floorSide } = claim;
  if (tileX < 0 || tileZ < 0 || tileX > floorSide || tileZ > floorSide) return { kind: "out" };
  const countCover = (corner: Corner) => (covers(claim, corner, tileX, tileZ) ? 1 : 0);
  const count = sumBy(placed, countCover);
  const whenCountOfZero = (): Region => ({ kind: "bare", corner: quadrant(tileX, tileZ, floorSide) });
  return match(count)
    .returnType<Region>()
    .when(constant(count >= 2), whenCountAboveTwo)
    .when(constant(count === 0), whenCountOfZero)
    .otherwise(otherwiseSingle);
}

/** Both panels lie in opposite corners. */
export const laidOpposite = (placed: Corner[]) => placed.length === 2 && placed[1] === opposite(placed[0]);

/** The bare corners of a laid floor. */
export const bareCorners = (placed: Corner[]): Corner[] => {
  const isBareCorner = (corner: Corner) => !includes(placed, corner);
  return laidOpposite(placed) ? CORNERS.filter(isBareCorner) : [];
};

export type Parity = "unknown" | "odd" | "even";
export const parityOf = (x: number): Parity => (x % 2 === 0 ? "even" : "odd");

/** Halving a claim whose floor and panel are both even. */
export const halve = ({ floorSide, panelSide }: Claim): Claim => ({
  floorSide: floorSide / 2,
  panelSide: panelSide / 2,
});

interface BlemishOfInput {
  readonly mistakes: number;
  readonly extra: number;
}

/** Blemishes: a mistake counts twice, an extra cut or a wasted move once. */
export const blemishOf = ({ mistakes, extra }: BlemishOfInput) => 2 * mistakes + extra;

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
