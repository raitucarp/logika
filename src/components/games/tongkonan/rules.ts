import { includes, sumBy } from "lodash-es";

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
export const opposite = (c: Corner) => ((c + 2) % 4) as Corner;
export const isLeft = (c: Corner) => c === 0 || c === 3;
export const isBack = (c: Corner) => c === 0 || c === 1;

export interface Claim {
  m: number;
  n: number;
}

export function parseClaim(id: string): Claim {
  const [m, n] = id.split("/").map(Number);
  return { m, n };
}

export const overlapSide = ({ m, n }: Claim) => 2 * n - m;
export const bareSide = ({ m, n }: Claim) => m - n;
export const overlapArea = (c: Claim) => overlapSide(c) ** 2;
/** Both bare corners together. */
export const bareArea = (c: Claim) => 2 * bareSide(c) ** 2;

/** "more": the overlap is larger (the claim is too short); "less": the bare corners are larger (too long). */
export type Verdict = "more" | "same" | "less";
export const VERDICTS: Verdict[] = ["more", "same", "less"];
export function verdictOf(c: Claim): Verdict {
  const d = overlapArea(c) - bareArea(c);
  return d > 0 ? "more" : d < 0 ? "less" : "same";
}

/** The cut: the overlap square becomes the floor, a bare corner the panel. */
export const nextClaim = (c: Claim): Claim => ({ m: overlapSide(c), n: bareSide(c) });

/** The descent stops when the panel is as large as the floor (no bare corner is left). */
export const atBottom = (c: Claim) => c.m === c.n;

/** Number of cuts from a claim down to the bottom. */
export const cutsToBottom = (c: Claim, limit = 30): number => (atBottom(c) || limit <= 0 ? 0 : 1 + cutsToBottom(nextClaim(c), limit - 1));

/** The corner whose quarter holds a tile point. */
export const quadrant = (u: number, v: number, m: number): Corner => {
  const left = u < m / 2;
  const back = v < m / 2;
  return back ? (left ? 0 : 1) : left ? 3 : 2;
};

/** Does a panel in corner `c` cover the tile point? */
export const covers = ({ m, n }: Claim, c: Corner, u: number, v: number) =>
  (isLeft(c) ? u < n : u > m - n) && (isBack(c) ? v < n : v > m - n);

export type Region = { kind: "overlap" } | { kind: "bare"; corner: Corner } | { kind: "single" } | { kind: "out" };

/** What lies under a tile point once panels are laid: covered twice, bare, or covered once. */
export function regionAt(c: Claim, placed: Corner[], u: number, v: number): Region {
  if (u < 0 || v < 0 || u > c.m || v > c.m) return { kind: "out" };
  const count = sumBy(placed, (corner) => (covers(c, corner, u, v) ? 1 : 0));
  return count >= 2 ? { kind: "overlap" } : count === 0 ? { kind: "bare", corner: quadrant(u, v, c.m) } : { kind: "single" };
}

/** Both panels lie in opposite corners. */
export const laidOpposite = (placed: Corner[]) => placed.length === 2 && placed[1] === opposite(placed[0]);

/** The bare corners of a laid floor. */
export const bareCorners = (placed: Corner[]): Corner[] =>
  laidOpposite(placed) ? ([0, 1, 2, 3] as Corner[]).filter((c) => !includes(placed, c)) : [];

export type Parity = "unknown" | "odd" | "even";
export const parityOf = (x: number): Parity => (x % 2 === 0 ? "even" : "odd");

/** Halving a claim whose floor and panel are both even. */
export const halve = (c: Claim): Claim => ({ m: c.m / 2, n: c.n / 2 });

/** Blemishes: a mistake counts twice, an extra cut or a wasted move once. */
export const blemishOf = (s: { mistakes: number; extra: number }) => 2 * s.mistakes + s.extra;

export const starsFor = (blemish: number): 1 | 2 | 3 => (blemish === 0 ? 3 : blemish <= 3 ? 2 : 1);
