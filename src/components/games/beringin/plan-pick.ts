import { flatMap, map, maxBy, some } from "lodash-es";
import { match } from "ts-pattern";
import { backdropOf, seenBy } from "./backdrop";
import { viewOf } from "./frame";
import { TEXT_MIN } from "./layout";
import { REFERENCE, type ScreenBox, type Shape } from "./look";
import { tallPlan } from "./plan-tall";
import type { Labels, Spec } from "./types";

/**
 * Picks the arrangement of a level for a canvas shape: the one whose smallest
 * letters are largest on the shape's reference canvas, up to a comfortable
 * size, and then the one with the biggest buds. Text scale, label tiers per
 * row, tray columns, the papan width and the climb row are tried together;
 * buds stay big enough to tap. Each level and shape is planned once.
 */

/** Pixels per screen unit when `box` is framed on a w × h canvas. */
export const pxPerUnit = (box: ScreenBox, width: number, height: number) => height / (2 * viewOf(box, width, height).real);

/** Letter height (CSS px) of text of world size `size`: a glyph is 2/3 of its sprite. */
export const letterPx = (size: number, k: number) => (2 / 3) * size * k;

type Scored = ReturnType<typeof tallPlan> & { readonly score: { readonly px: number; readonly k: number } };
const known = new WeakMap<Spec, Partial<Record<Shape, Scored>>>();
const SCALES = [0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3];

function search(spec: Spec, labels: Labels, shape: Shape): Scored {
  const ref = REFERENCE[shape];
  const isSide = shape === "wide";
  const pers = match(spec).when(() => spec.grow, () => isSide ? [2, 3, 4, 5] : [1, 2, 3]).otherwise(() => [3]);
  const staggers = spec.climb ? [false, true] : [false];
  const boards = some(spec.tasks ?? [], ({ kind }) => kind !== "choose") ? [true, false] : [false];
  const atScale = (u: number): Scored[] =>
    flatMap([1, 2, 3], (tiers) =>
      flatMap(pers, (per) =>
        flatMap(boards, (isWide) =>
          map(staggers, (isStagger) => {
            const plan = tallPlan(spec, labels, { u, tiers, per, isWide, isStagger, isSide });
            const k = pxPerUnit(plan.box, ref.w, ref.h);
            return { ...plan, score: { px: letterPx(TEXT_MIN * u, k), k } };
          })
        )
      )
    );
  const usable = (list: Scored[]) => list.filter(({ isClean, score }) => isClean && score.k >= ref.k);
  const best = (list: Scored[]) => maxBy(list, ({ score }) => Math.min(score.px, ref.px) + score.k * 1e-3);
  // Larger text means a larger box and smaller buds: the first scale whose letters are plenty wins.
  const climb = (index: number, seen: Scored[]): Scored => {
    if (index >= SCALES.length) return best(usable(seen)) ?? best(seen) ?? seen[0];
    const now = atScale(SCALES[index]);
    const plenty = usable(now).filter(({ score }) => score.px >= ref.px);
    return plenty.length ? (best(plenty) ?? now[0]) : climb(index + 1, [...seen, ...now]);
  };
  return climb(0, []);
}

/** Backdrop houses and trees where every canvas of the shape shows them whole; the yard reaches under them. */
const withBackdrop = (scored: Scored, shape: Shape): Scored => {
  const { box, rects, scenery } = scored;
  const seen = seenBy(box, shape);
  const props = backdropOf(rects, seen);
  const reach = { x0: Math.min(scenery.x0, seen.sx0 - 0.3), x1: Math.max(scenery.x1, seen.sx1 + 0.3) };
  return { ...scored, scenery: { ...scenery, ...reach, props } };
};

export function bestPlan(spec: Spec, labels: Labels, shape: Shape) {
  const mine = known.get(spec) ?? {};
  const plan = mine[shape] ?? withBackdrop(search(spec, labels, shape), shape);
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}
