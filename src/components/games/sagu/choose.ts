import { filter, flatMap, map, maxBy, range, some, uniq } from "lodash-es";
import { viewFor } from "./frame";
import { MIN_SIZE, REFERENCE, type Shape } from "./layout";
import { makePlan, type Measure, type Plan, type PlanChoice, type SignMode } from "./plan";
import type { Stations } from "./stations";
import type { Labels, Specification } from "./types";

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
  readonly pixels: number;
  readonly ppu: number;
}

const WEIGHT: Record<SignMode, number> = { roof: 1, wall: 0.85, name: 0.5 };
const SCALES = [0.9, 1, 1.1, 1.2, 1.3, 1.45, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2];
const known = new WeakMap<Specification, Partial<Record<Shape, ShapedPlan>>>();

const measureWeightedScale = ({ ppu, sign }: ShapedPlan) => ppu * WEIGHT[sign];

export function bestPlan(
  specification: Specification,
  stations: Stations,
  labels: Labels,
  shape: Shape,
  measure: Measure
): ShapedPlan {
  const mine = known.get(specification) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const ref = REFERENCE[shape];
  const length = specification.stations.length;
  const isTall = shape !== "wide";
  // Names alone are enough only where the signs are not the puzzle (no sealed huts, no tables to chain).
  const signs: SignMode[] =
    some(specification.stations, "sealed") || specification.pots?.length ? ["roof", "wall"] : ["roof", "wall", "name"];
  const countColumns = (rowsWanted: number) => Math.ceil(length / rowsWanted);
  const columnsList = uniq(map(range(1, length + 1), countColumns));
  const createChoice = (scale: number) => {
    const listColumnChoices = (columns: number) => {
      const listSignChoices = (sign: SignMode) => {
        const createPlanChoice = (isBeside: boolean) => ({ textScale: scale, columns, sign, isBeside, isTall });
        return map(isTall ? [false] : [true, false], createPlanChoice);
      };
      return flatMap(signs, listSignChoices);
    };
    return flatMap(columnsList, listColumnChoices);
  };
  const choices: PlanChoice[] = flatMap(SCALES, createChoice);
  const createShapedPlan = (planChoice: PlanChoice): ShapedPlan => {
    const plan = makePlan(specification, stations, labels, measure, planChoice);
    const ppu = viewFor(plan.box, ref.width, ref.height).ppu;
    return { ...plan, shape, ppu, pixels: (2 / 3) * MIN_SIZE * planChoice.textScale * ppu };
  };
  const tried = map(choices, createShapedPlan);
  const isPixelsAbovePixels = ({ pixels }: ShapedPlan) => pixels >= ref.pixels;
  const plenty = filter(tried, isPixelsAbovePixels);
  const plan = plenty.length
    ? (maxBy(plenty, measureWeightedScale) ?? plenty[0])
    : (maxBy(tried, "pixels") ?? tried[0]);
  known.set(specification, { ...mine, [shape]: plan });
  return plan;
}
