import { filter, flatMap, map, maxBy, range, some, uniq } from "lodash-es";
import { viewFor } from "./frame";
import { MIN_SIZE, REFERENCE, type Shape } from "./layout";
import { makePlan, type Measure, type Plan, type PlanChoice, type SignMode } from "./plan";
import type { Stations } from "./rules";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement of a level for a canvas shape: every text scale,
 * stations per row, sign place (above the roofs, on the hut walls, names only) and
 * board place (beside on wide canvases, below on all) is tried on the
 * shape's reference canvas. Of the arrangements whose smallest letters
 * reach the shape's target size, the biggest pieces win (fuller signs
 * count for more);
 * failing that, the largest letters.
 */

export interface ShapedPlan extends Plan {
  readonly shape: Shape;
  /** CSS px of the smallest letters on the reference canvas. */
  readonly px: number;
  readonly ppu: number;
}

const WEIGHT: Record<SignMode, number> = { roof: 1, wall: 0.85, name: 0.5 };
const SCALES = [0.9, 1, 1.1, 1.2, 1.3, 1.45, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2];
const known = new WeakMap<Spec, Partial<Record<Shape, ShapedPlan>>>();

export function bestPlan(spec: Spec, stations: Stations, labels: Labels, shape: Shape, measure: Measure): ShapedPlan {
  const mine = known.get(spec) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const ref = REFERENCE[shape];
  const n = spec.stations.length;
  const isTall = shape !== "wide";
  // Names alone are enough only where the signs are not the puzzle (no sealed huts, no tables to chain).
  const signs: SignMode[] = some(spec.stations, "sealed") || spec.pots?.length ? ["roof", "wall"] : ["roof", "wall", "name"];
  const colsList = uniq(map(range(1, n + 1), (rowsWanted) => Math.ceil(n / rowsWanted)));
  const choices: PlanChoice[] = flatMap(SCALES, (k) =>
    flatMap(colsList, (cols) =>
      flatMap(signs, (sign) => map(isTall ? [false] : [true, false], (isBeside) => ({ k, cols, sign, isBeside, isTall })))
    )
  );
  const tried = map(choices, (planChoice): ShapedPlan => {
    const plan = makePlan(spec, stations, labels, measure, planChoice);
    const ppu = viewFor(plan.box, ref.w, ref.h).ppu;
    return { ...plan, shape, ppu, px: (2 / 3) * MIN_SIZE * planChoice.k * ppu };
  });
  const plenty = filter(tried, ({ px }) => px >= ref.px);
  const plan = plenty.length ? (maxBy(plenty, ({ ppu, sign }) => ppu * WEIGHT[sign]) ?? plenty[0]) : (maxBy(tried, "px") ?? tried[0]);
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}
