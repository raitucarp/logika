import { flatMap, fromPairs, map, max } from "lodash-es";
import { screenOf, size } from "./frame";
import { SIZE } from "./layout";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import type { Measure, Point, Spot } from "./plan-measures";

interface CreatePotSpotResult {
  x: number;
  z: number;
}

/** Jetty, house and pots. Wide: the jetty left, the pots (in a column, names right) or house right. Tall: the pots in a row in front, names below. */
export function walkwayEnds(
  specification: Specification,
  labels: Labels,
  measure: Measure,
  textScale: number,
  isCurrentlyTall: boolean,
  x0: number,
  x1: number
) {
  const pots = specification.pots ?? [];
  const measurePot = (pot: string) => measure(fill(labels.potCount, { p: pot, n: 4 }), SIZE.item);
  const potWidth = (max(map(pots, measurePot)) ?? 0) * textScale;
  const leftX = x0 - 0.2;
  const rightX = x1 + 0.2;
  const jetty = { x: isCurrentlyTall ? leftX - 0.2 : leftX - 0.75, z: 0.15 };
  const house = { x: isCurrentlyTall ? rightX + 0.5 : rightX + 1.0, z: -0.2 };
  const potDeltaX = Math.max(1.1, potWidth + 0.15);
  const potDeltaZ = Math.max(1.0, (SIZE.item * textScale + 0.18) / size);
  const createPotSpot = (pot: string, index: number): [string, CreatePotSpotResult] => [
    pot,
    isCurrentlyTall
      ? { x: (index - (pots.length - 1) / 2) * potDeltaX, z: 1.0 }
      : { x: rightX + 0.7, z: (index - (pots.length - 1) / 2) * potDeltaZ },
  ];
  const potSpots: Record<string, Spot> = fromPairs(map(pots, createPotSpot));
  const potLabel = isCurrentlyTall
    ? { deltaX: 0, deltaZ: 0.5, y: 0 }
    : { deltaX: 0.4 + potWidth / 2, deltaZ: 0, y: 0.25 };
  const houseWidth = Math.max(1.6, measure(labels.houseSign, SIZE.house) * textScale);
  const createPotPoint = (pot: string) => {
    const potSpot = potSpots[pot];
    const label = screenOf(0, potLabel.y, potSpot.z + potLabel.deltaZ);
    return [
      { screenX: potSpot.x - 0.45, screenY: screenOf(0, 0.6, potSpot.z).screenY },
      { screenX: potSpot.x + potLabel.deltaX + potWidth / 2, screenY: label.screenY - (SIZE.item * textScale) / 2 },
      { screenX: potSpot.x - potWidth / 2, screenY: label.screenY - (SIZE.item * textScale) / 2 },
    ];
  };
  const potPoints: Point[] = flatMap(pots, createPotPoint);
  const housePoints: Point[] = pots.length
    ? []
    : [
        { screenX: house.x + houseWidth / 2, screenY: screenOf(0, 2.2, house.z).screenY + SIZE.house * textScale },
        { screenX: house.x + 0.8, screenY: screenOf(0, 0, house.z + 0.8).screenY },
      ];
  const wideEnds: Point[] = isCurrentlyTall
    ? housePoints
    : [{ screenX: jetty.x - 0.65, screenY: screenOf(0, 0, jetty.z + 0.65).screenY }, ...housePoints];
  return {
    jetty,
    house,
    potSpots,
    potLabel,
    potW: potWidth,
    spine: { x0: isCurrentlyTall ? leftX : jetty.x, x1: isCurrentlyTall || pots.length ? rightX : house.x },
    points: [...potPoints, ...wideEnds],
  };
}
