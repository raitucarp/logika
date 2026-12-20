import { constant, flatMap, map, maxBy, some } from "lodash-es";
import { match } from "ts-pattern";
import { backdropOf, seenBy } from "./backdrop";
import { viewOf } from "./frame";
import { TEXT_MIN } from "./layout";
import { REFERENCE, type ScreenBox, type Shape } from "./look";
import { tallPlan } from "./plan-tall";
import type { Labels, Specification, TaskSpecification } from "./types";

/**
 * Picks the arrangement of a level for a canvas shape: the one whose smallest
 * letters are largest on the shape's reference canvas, up to a comfortable
 * size, and then the one with the biggest buds. Text scale, label tiers per
 * row, tray columns, the papan width and the climb row are tried together;
 * buds stay big enough to tap. Each level and shape is planned once.
 */

/** Pixels per screen unit when `box` is framed on a w × h canvas. */
export const pixelsPerUnit = (box: ScreenBox, width: number, height: number) =>
  height / (2 * viewOf(box, width, height).real);

/** Letter height (CSS px) of text of world size `size`: a glyph is 2/3 of its sprite. */
export const letterPixels = (size: number, unitPixels: number) => (2 / 3) * size * unitPixels;

type Scored = ReturnType<typeof tallPlan> & {
  readonly score: { readonly pixels: number; readonly unitPixels: number };
};
const known = new WeakMap<Specification, Partial<Record<Shape, Scored>>>();
const SCALES = [0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3];

const otherwisePers = () => [3];
const isNotChoose = ({ kind }: TaskSpecification) => kind !== "choose";

function search(specification: Specification, labels: Labels, shape: Shape): Scored {
  const ref = REFERENCE[shape];
  const isSide = shape === "wide";
  const whenHasGrow = () => (isSide ? [2, 3, 4, 5] : [1, 2, 3]);
  const pers = match(specification).when(constant(specification.grow), whenHasGrow).otherwise(otherwisePers);
  const staggers = specification.climb ? [false, true] : [false];
  const boards = some(specification.tasks ?? [], isNotChoose) ? [true, false] : [false];
  const atScale = (textScale: number): Scored[] => {
    const planWithTiers = (tiers: number) => {
      const planWithRowLength = (per: number) => {
        const planWithBoardWidth = (isWide: boolean) => {
          const planWithStagger = (isStagger: boolean) => {
            const plan = tallPlan(specification, labels, { textScale, tiers, per, isWide, isStagger, isSide });
            const unitPixels = pixelsPerUnit(plan.box, ref.width, ref.height);
            return { ...plan, score: { pixels: letterPixels(TEXT_MIN * textScale, unitPixels), unitPixels } };
          };
          return map(staggers, planWithStagger);
        };
        return flatMap(boards, planWithBoardWidth);
      };
      return flatMap(pers, planWithRowLength);
    };
    return flatMap([1, 2, 3], planWithTiers);
  };
  const usable = (list: Scored[]) => {
    const isUsablePlan = ({ isClean, score }: Scored) => isClean && score.unitPixels >= ref.unitPixels;
    return list.filter(isUsablePlan);
  };
  const best = (list: Scored[]) => {
    const measurePlanScore = ({ score }: Scored) => Math.min(score.pixels, ref.pixels) + score.unitPixels * 1e-3;
    return maxBy(list, measurePlanScore);
  };
  // Larger text means a larger box and smaller buds: the first scale whose letters are plenty wins.
  const climb = (index: number, seen: Scored[]): Scored => {
    if (index >= SCALES.length) return best(usable(seen)) ?? best(seen) ?? seen[0];
    const now = atScale(SCALES[index]);
    const isPixelsAbovePixels = ({ score }: Scored) => score.pixels >= ref.pixels;
    const plenty = usable(now).filter(isPixelsAbovePixels);
    return plenty.length ? (best(plenty) ?? now[0]) : climb(index + 1, [...seen, ...now]);
  };
  return climb(0, []);
}

/** Backdrop houses and trees where every canvas of the shape shows them whole; the yard reaches under them. */
const withBackdrop = (scored: Scored, shape: Shape): Scored => {
  const { box, rectangles, scenery } = scored;
  const seen = seenBy(box, shape);
  const props = backdropOf(rectangles, seen);
  const reach = { x0: Math.min(scenery.x0, seen.screenX0 - 0.3), x1: Math.max(scenery.x1, seen.screenX1 + 0.3) };
  return { ...scored, scenery: { ...scenery, ...reach, props } };
};

export function bestPlan(specification: Specification, labels: Labels, shape: Shape) {
  const mine = known.get(specification) ?? {};
  const plan = mine[shape] ?? withBackdrop(search(specification, labels, shape), shape);
  known.set(specification, { ...mine, [shape]: plan });
  return plan;
}
