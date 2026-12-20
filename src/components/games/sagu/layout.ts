import { constant, map, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { isInjective, isSurjective } from "./rules";
import { itemText } from "./text";
import type { Labels, StationSpecification } from "./types";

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
export const STAND_DELTA_Z = 0.66;

/** Order board rows, in board units (the board is scaled by the text scale). */
export const PANEL = { pad: 0.2, tab: 0.44, row: 0.38, button: 0.52, gap: 0.14 };

export type Shape = "phone" | "tablet" | "wide";

export const TALL = 1.1;

const whenWide = () => "wide" as const;
const whenPhone = () => "phone" as const;
const otherwiseTablet = () => "tablet" as const;
export const shapeOf = (width: number, height: number, tallUntil = TALL): Shape =>
  match(width)
    .when(constant(width / height >= tallUntil), whenWide)
    .when(constant(width < 500), whenPhone)
    .otherwise(otherwiseTablet);

/** The canvas each shape is planned on and the letter size (CSS px) wanted there. */
export const REFERENCE: Record<Shape, { width: number; height: number; pixels: number }> = {
  phone: { width: 341, height: 512, pixels: 12.5 },
  tablet: { width: 709, height: 887, pixels: 14 },
  wide: { width: 1221, height: 686, pixels: 14.5 },
};

/** The kind of a sealed station, read from its (hidden) table. */
export const badgeOf = (labels: Labels, station: StationSpecification) => {
  const [isCurrentlyInjective, isCurrentlySurjective] = [isInjective(station), isSurjective(station)];
  return match(isCurrentlyInjective)
    .when(constant(isCurrentlyInjective && isCurrentlySurjective), constant(labels.badgeBoth))
    .when(constant(isCurrentlyInjective), constant(labels.badgeInj))
    .when(constant(isCurrentlySurjective), constant(labels.badgeSurj))
    .otherwise(constant(labels.badgeNone));
};

/** Lines under a station's name: its kind (sealed), its own lines, or its table. */
export const signLines = (labels: Labels, station: StationSpecification) => {
  const writeMapping = ([x, y]: [string, string]) => `${itemText(labels, x)} ↦ ${itemText(labels, y)}`;
  return station.sealed ? [badgeOf(labels, station)] : (station.sign ?? map(toPairs(station.map ?? {}), writeMapping));
};

/** Centre heights of stacked sprites (listed top to bottom) whose bottom is at `base`, `gap` apart on screen. */
export function stackY(base: number, heights: number[], gap: number, screenY: number) {
  const below = (index: number) => {
    const accumulateHeights = (height: number, lowerHeight: number) => height + lowerHeight + gap;
    return heights.slice(index + 1).reduce(accumulateHeights, 0);
  };
  const measureCenterHeight = (height: number, index: number) => base + (below(index) + height / 2) / screenY;
  return map(heights, measureCenterHeight);
}
