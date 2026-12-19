import { includes, sumBy } from "lodash-es";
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
export const opposite = (c: Corner): Corner => CORNERS[(c + 2) % 4];
export const isLeft = (c: Corner) => c === 0 || c === 3;
export const isBack = (c: Corner) => c === 0 || c === 1;

export interface Claim {
  readonly m: number;
  readonly n: number;
}

export function parseClaim(id: string): Claim {
  const [m, n] = id.split("/").map(Number);
  return { m, n };
}

export const overlapSide = ({ m, n }: Claim) => 2 * n - m;
export const bareSide = ({ m, n }: Claim) => m - n;
export const overlapArea = (claim: Claim) => overlapSide(claim) ** 2;
/** Both bare corners together. */
export const bareArea = (claim: Claim) => 2 * bareSide(claim) ** 2;

/** "more": the overlap is larger (the claim is too short); "less": the bare corners are larger (too long). */
export type Verdict = "more" | "same" | "less";
export const VERDICTS: Verdict[] = ["more", "same", "less"];
export function verdictOf(claim: Claim): Verdict {
  const d = overlapArea(claim) - bareArea(claim);
  return match(d)
    .when(() => d > 0, () => "more" as const)
    .when(() => d < 0, () => "less" as const)
    .otherwise(() => "same" as const);
}

/** The cut: the overlap square becomes the floor, a bare corner the panel. */
export const nextClaim = (claim: Claim): Claim => ({ m: overlapSide(claim), n: bareSide(claim) });

/** The descent stops when the panel is as large as the floor (no bare corner is left). */
export const atBottom = ({ m, n }: Claim) => m === n;

/** Number of cuts from a claim down to the bottom. */
export const cutsToBottom = (claim: Claim, limit = 30): number => (atBottom(claim) || limit <= 0 ? 0 : 1 + cutsToBottom(nextClaim(claim), limit - 1));

/** The corner whose quarter holds a tile point. */
export const quadrant = (u: number, v: number, m: number): Corner => {
  const isLeft = u < m / 2;
  const isBack = v < m / 2;
  return match(isBack)
    .returnType<Corner>()
    .when(() => isBack, () => isLeft ? 0 : 1)
    .when(() => isLeft, () => 3)
    .otherwise(() => 2);
};

/** Does a panel in corner `c` cover the tile point? */
export const covers = ({ m, n }: Claim, c: Corner, u: number, v: number) =>
  (isLeft(c) ? u < n : u > m - n) && (isBack(c) ? v < n : v > m - n);

export type Region = { readonly kind: "overlap" } | { readonly kind: "bare"; readonly corner: Corner } | { readonly kind: "single" } | { readonly kind: "out" };

/** What lies under a tile point once panels are laid: covered twice, bare, or covered once. */
export function regionAt(claim: Claim, placed: Corner[], u: number, v: number): Region {
  const { m } = claim;
  if (u < 0 || v < 0 || u > m || v > m) return { kind: "out" };
  const count = sumBy(placed, (corner) => (covers(claim, corner, u, v) ? 1 : 0));
  return match(count)
    .returnType<Region>()
    .when(() => count >= 2, () => ({ kind: "overlap" }))
    .when(() => count === 0, () => ({ kind: "bare", corner: quadrant(u, v, m) }))
    .otherwise(() => ({ kind: "single" }));
}

/** Both panels lie in opposite corners. */
export const laidOpposite = (placed: Corner[]) => placed.length === 2 && placed[1] === opposite(placed[0]);

/** The bare corners of a laid floor. */
export const bareCorners = (placed: Corner[]): Corner[] =>
  laidOpposite(placed) ? CORNERS.filter((c) => !includes(placed, c)) : [];

export type Parity = "unknown" | "odd" | "even";
export const parityOf = (x: number): Parity => (x % 2 === 0 ? "even" : "odd");

/** Halving a claim whose floor and panel are both even. */
export const halve = ({ m, n }: Claim): Claim => ({ m: m / 2, n: n / 2 });

/** Blemishes: a mistake counts twice, an extra cut or a wasted move once. */
export const blemishOf = ({ mistakes, extra }: { readonly mistakes: number; readonly extra: number }) => 2 * mistakes + extra;

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 3, () => 2)
  .otherwise(() => 1);
