import { map, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { isInjective, isSurjective } from "./rules";
import { itemText } from "./text";
import type { Labels, StationSpec } from "./types";

/**
 * Sizes and shapes shared by the planner and the pieces. The site group is
 * turned 45°, so local x runs straight across the screen, y up, and +z
 * toward the viewer. The stations stand on stilts behind the walkway
 * (z < 0), the walkway runs along z = 0 from the jetty (left) to the
 * Ondofolo's house or the serving pots (right), the order board stands
 * beside or in front.
 */

/** World height of each kind of in-world text at text scale 1 (a letter is about 2/3 of it). */
export const SIZE = { name: 0.34, line: 0.3, item: 0.3, tab: 0.3, title: 0.32, row: 0.3, button: 0.32, house: 0.32 };
export const MIN_SIZE = 0.3;

/** The hut on a station's deck, and the height its sign starts at. */
export const HUT = { w: 0.95, d: 0.8, deck: 1.25, signY: 1.32 };
/** Centre depth of the front row of stations; a batch waits in front of its station. */
export const FRONT_Z = -1.35;
export const STAND_DZ = 0.66;

/** Order board rows, in board units (the board is scaled by the text scale). */
export const PANEL = { pad: 0.2, tab: 0.44, row: 0.38, btn: 0.52, gap: 0.14 };

export type Shape = "phone" | "tablet" | "wide";

export const TALL = 1.1;
export const shapeOf = (width: number, height: number, tallUntil = TALL): Shape => match(width)
  .when(() => width / height >= tallUntil, () => "wide" as const)
  .when(() => width < 500, () => "phone" as const)
  .otherwise(() => "tablet" as const);

/** The canvas each shape is planned on and the letter size (CSS px) wanted there. */
export const REFERENCE: Record<Shape, { w: number; h: number; px: number }> = {
  phone: { w: 341, h: 512, px: 12.5 },
  tablet: { w: 709, h: 887, px: 14 },
  wide: { w: 1221, h: 686, px: 14.5 },
};

/** The kind of a sealed station, read from its (hidden) table. */
export const badgeOf = (labels: Labels, station: StationSpec) => {
  const [isCurrentlyInjective, isCurrentlySurjective] = [isInjective(station), isSurjective(station)];
  return match(isCurrentlyInjective)
    .when(() => isCurrentlyInjective && isCurrentlySurjective, () => labels.badgeBoth)
    .when(() => isCurrentlyInjective, () => labels.badgeInj)
    .when(() => isCurrentlySurjective, () => labels.badgeSurj)
    .otherwise(() => labels.badgeNone);
};

/** Lines under a station's name: its kind (sealed), its own lines, or its table. */
export const signLines = (labels: Labels, station: StationSpec) =>
  station.sealed ? [badgeOf(labels, station)] : (station.sign ?? map(toPairs(station.map ?? {}), ([x, y]) => `${itemText(labels, x)} ↦ ${itemText(labels, y)}`));

/** Centre heights of stacked sprites (listed top to bottom) whose bottom is at `base`, `gap` apart on screen. */
export function stackY(base: number, heights: number[], gap: number, sy: number) {
  const below = (index: number) => heights.slice(index + 1).reduce((height, h) => height + h + gap, 0);
  return map(heights, (height, index) => base + (below(index) + height / 2) / sy);
}
