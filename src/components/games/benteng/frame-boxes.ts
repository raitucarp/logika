import { flatMap, map, max, min } from "lodash-es";

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

interface Point {
  readonly screenX: number;
  readonly screenY: number;
}

export const boxOf = (points: Point[]): ScreenBox => ({
  screenX0: min(map(points, "screenX")) ?? -5,
  screenX1: max(map(points, "screenX")) ?? 5,
  screenY0: min(map(points, "screenY")) ?? -3,
  screenY1: max(map(points, "screenY")) ?? 3,
});

const toBoxCorners = ({ screenX0, screenY0, screenX1, screenY1 }: ScreenBox) => [
  { screenX: screenX0, screenY: screenY0 },
  { screenX: screenX1, screenY: screenY1 },
];

export const unionBox = (boxes: ScreenBox[]) => boxOf(flatMap(boxes, toBoxCorners));
