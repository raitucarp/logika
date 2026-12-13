import { flatMap, map, maxBy, some } from "lodash-es";
import { TEXT_MIN } from "./layout";
import { PHONE, type ScreenBox } from "./look";
import { tallPlan } from "./plan-tall";
import type { Labels, Spec } from "./types";

/**
 * Picks the tall arrangement that makes the smallest letters largest on the
 * reference phone canvas (up to a comfortable size, then the one with the
 * biggest buds): text scale, label tiers per row, tray columns, the papan
 * width and the climb row are tried together, keeping buds big enough to tap.
 */

/** Margin (screen units) the framer keeps around the box. */
export const FRAME_MARGIN = 0.18;
const MIN_K = 22;
/** Letters this large are plenty: beyond it, bigger buds (a larger k) win. */
const ENOUGH_PX = 13;

/** Pixels per screen unit when `box` is framed on a tall canvas of w × h px with the given bands. */
export const tallK = (box: ScreenBox, w: number, h: number, top: number, bottom: number) =>
  Math.min(w / (box.sx1 - box.sx0 + 2 * FRAME_MARGIN), (h * (1 - top - bottom)) / (box.sy1 - box.sy0 + 2 * FRAME_MARGIN));

/** Letter height (CSS px) of text of world size `size`: a glyph is 2/3 of its sprite. */
export const letterPx = (size: number, k: number) => (2 / 3) * size * k;

export function bestTall(spec: Spec, labels: Labels) {
  const us = [1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3];
  const pers = spec.grow ? [1, 2, 3] : [3];
  const staggers = spec.climb ? [false, true] : [false];
  const boards = some(spec.tasks ?? [], (t) => t.kind !== "choose") ? [true, false] : [false];
  const tries = flatMap(us, (u) =>
    flatMap([1, 2, 3], (tiers) =>
      flatMap(pers, (per) =>
        flatMap(boards, (wide) =>
          map(staggers, (stagger) => {
            const plan = tallPlan(spec, labels, { u, tiers, per, wide, stagger });
            const k = plan.box ? tallK(plan.box, PHONE.w, PHONE.h, 0.22, 0.11) : 0;
            return { ...plan, score: { px: letterPx(TEXT_MIN * u, k), k } };
          })
        )
      )
    )
  );
  const usable = tries.filter((p) => p.clean && p.score.k >= MIN_K);
  return maxBy(usable.length ? usable : tries, (p) => Math.min(p.score.px, ENOUGH_PX) + p.score.k * 1e-3) ?? tries[0];
}
