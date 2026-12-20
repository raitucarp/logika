import { flatMap, map, max, min } from "lodash-es";
import type { ScreenBox } from "./frame";
import type { PlacePlaqueOnBeachInput } from "./plan-types";
import { wrap } from "./plan-helpers";

/**
 * Where everything stands in the strait (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. From the back: Ternate's
 * island sign and berth signs, the jetties of Ternate (Tidore's boats moor
 * there), Ternate's waiting fleet, Tidore's waiting fleet, the jetties of
 * Tidore (Ternate's boats moor there), Tidore's berth signs and island sign,
 * then the plaques on Tidore's beach. Rows are spaced on screen by the text
 * height, so labels never overlap at any text scale.
 */

export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { label: 0.28, plaque: 0.3, island: 0.3, arrow: 0.34 };
export const MIN_SIZE = 0.28;
/** Height of boat labels above the water. */
export const LABEL_Y = 0.78;
/** Hull length of a boat of length 1–3, and the length of a jetty of length 1–3. */
export const hullOf = (boatSize: number) => 0.35 + 0.25 * boatSize;
export const jettyOf = (jettySize: number) => 0.5 + 0.28 * jettySize;

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  /** Widest boat, berth or tag label. */
  readonly label: number;
  /** Widest island sign. */
  readonly island: number;
  /** Plaque widths of every step (one list per step). */
  readonly plaques: number[][];
  readonly arrow: number;
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isTall: boolean;
  /** Visible slots, and whether the page buttons show (fewer slots than the fleets need). */
  readonly visibleSlots: number;
  readonly isPaged: boolean;
}

/** Depth at which a point at height y shows at screen height sy. */
const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { label, arrow, island } = dimensions;
  const { textScale, visibleSlots, isPaged, isTall } = planChoice;
  const deltaX = Math.max(1.05, label * textScale + 0.24);
  const half = (visibleSlots * deltaX) / 2;
  const slotX = (index: number) => (index - (visibleSlots - 1) / 2) * deltaX;
  const labelStep = Math.max(0.66, SIZE.label * textScale + 0.32);
  const labelY = LABEL_Y;

  const firstMooringTop = screenY * labelY - size * 0.4;
  const firstSign = { z: -0.3, y: (firstMooringTop + labelStep - size * 0.3) / screenY };
  const firstIsle = { z: -1.1, y: (firstMooringTop + 2.05 * labelStep - size * 1.1) / screenY };
  const firstWaitZ = Math.max(2.05, zAt(labelY, screenY * labelY - size * (0.05 + hullOf(3) / 2) - 1.25 * labelStep));
  const secondWaitZ = Math.max(firstWaitZ + 1.25, zAt(labelY, screenY * labelY - size * firstWaitZ - 1.25 * labelStep));
  const secondQuayZ = Math.max(
    secondWaitZ + 2.05,
    zAt(labelY, screenY * labelY - size * secondWaitZ - 1.25 * labelStep) + 0.05 + hullOf(3) / 2
  );
  const secondMooringBottom = screenY * labelY - size * (secondQuayZ - 0.05 - hullOf(1) / 2);
  const signBsy = secondMooringBottom - labelStep;
  const secondSign = { y: Math.max(0.2, (signBsy + size * (secondQuayZ + 0.3)) / screenY), z: 0 };
  secondSign.z = zAt(secondSign.y, signBsy);
  const isleBsy = signBsy - 1.1 * labelStep;
  const secondIsle = { y: 0.3, z: zAt(0.3, isleBsy) };

  const plaqueHeight = SIZE.plaque * textScale + 0.3;
  const room = Math.max(2 * half, (max(flatMap(dimensions.plaques)) ?? 0) * textScale + 0.4);
  const createPlaque = (plaque: number[]) => {
    const scalePlaqueWidth = (width: number) => width * textScale + 0.4;
    const placePlaqueOnBeach = ({ x, row }: PlacePlaqueOnBeachInput) => ({
      x,
      z: zAt(0.34, isleBsy - 1.15 * labelStep - row * (plaqueHeight + 0.2)),
    });
    return map(wrap(map(plaque, scalePlaqueWidth), room, 0.25), placePlaqueOnBeach);
  };
  const plaques = map(dimensions.plaques, createPlaque);
  const countPlaqueRows = (plaque: number[]) => {
    const scalePlaqueWidth = (width: number) => width * textScale + 0.4;
    return (max(map(wrap(map(plaque, scalePlaqueWidth), room, 0.25), "row")) ?? -1) + 1;
  };
  const plaqueRows = max(map(dimensions.plaques, countPlaqueRows)) ?? 0;
  const plaqueLow =
    isleBsy - 1.15 * labelStep - Math.max(0, plaqueRows - 1) * (plaqueHeight + 0.2) - plaqueHeight / 2 - 0.15;

  const pageWidth = Math.max(0.8, arrow * textScale + 0.35);
  // Wide canvases: rafts on the strait at both ends; tall ones: beside Tidore's island sign (no extra width).
  const pageX = isTall ? (island * textScale) / 2 + 0.35 + pageWidth / 2 : half + 0.25 + pageWidth / 2;
  const pageZ = isTall ? secondIsle.z : (firstWaitZ + secondWaitZ) / 2;

  const box = (): ScreenBox => {
    const xValues = [
      -(isPaged ? pageX + pageWidth / 2 : half),
      isPaged ? pageX + pageWidth / 2 : half,
      (-island * textScale) / 2 - 0.2,
      (island * textScale) / 2 + 0.2,
      -room / 2,
      room / 2,
    ];
    const top = screenY * firstIsle.y - size * firstIsle.z + (SIZE.island * textScale) / 2 + 0.1;
    const bottom = plaqueRows > 0 ? plaqueLow : isleBsy - (SIZE.island * textScale) / 2 - 0.15;
    return { screenX0: min(xValues) ?? -5, screenX1: max(xValues) ?? 5, screenY0: bottom, screenY1: top };
  };
  const otherBox = box();
  const scenery = {
    x0: Math.min(otherBox.screenX0, -half) - 2.5,
    x1: Math.max(otherBox.screenX1, half) + 2.5,
    firstQuayZ: 0,
    secondQuayZ,
  };

  return {
    textScale,
    visibleSlots,
    isPaged,
    deltaX,
    half,
    slotX,
    u: labelStep,
    firstWaitZ,
    secondWaitZ,
    secondQuayZ,
    firstSign,
    firstIsle,
    secondSign,
    secondIsle,
    plaques,
    plaqueHeight,
    pageWidth,
    pageX,
    pageZ,
    box: otherBox,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
