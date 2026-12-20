import { compact, every, flatMap, map, max, min, some } from "lodash-es";
import type { Box, Point, Rectangle } from "./shapes-types";

export const rectangle = (
  centerX: number,
  centerY: number,
  width: number,
  height: number,
  rotation = 0
): Rectangle => ({ centerX, centerY, width, height, rotation });

/** Unit vectors along and across the text. */
const axes = ({ rotation }: Rectangle): [Point, Point] => {
  const [cosine, sine] = [Math.cos(rotation ?? 0), Math.sin(rotation ?? 0)];
  return [
    { x: cosine, y: sine },
    { x: -sine, y: cosine },
  ];
};

export const cornersOf = (rectangle: Rectangle): Point[] => {
  const { centerX, centerY } = rectangle;
  const [along, across] = axes(rectangle);
  const toRectangleCorner = ([first, second]: number[]) => ({
    x: centerX + (first * rectangle.width * along.x + second * rectangle.height * across.x) / 2,
    y: centerY + (first * rectangle.width * along.y + second * rectangle.height * across.y) / 2,
  });
  return map(
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    toRectangleCorner
  );
};

/** Screen bounds of a rectangle. */
export function boundsOf(rectangle: Rectangle): Box {
  const { rotation, centerX, centerY } = rectangle;
  if (!rotation)
    return {
      screenX0: centerX - rectangle.width / 2,
      screenX1: centerX + rectangle.width / 2,
      screenY0: centerY - rectangle.height / 2,
      screenY1: centerY + rectangle.height / 2,
    };
  const corners = cornersOf(rectangle);
  return {
    screenX0: min(map(corners, "x")) ?? centerX,
    screenX1: max(map(corners, "x")) ?? centerX,
    screenY0: min(map(corners, "y")) ?? centerY,
    screenY1: max(map(corners, "y")) ?? centerY,
  };
}

export const point = (x: number, y: number): Rectangle => rectangle(x, y, 0, 0);

type Axis = "x" | "y";

/**
 * Extent along the other axis of the part of a (possibly tilted) rectangle
 * inside the band lo ≤ x ≤ hi (`axis` "x") or lo ≤ y ≤ hi (`axis` "y");
 * null when it misses the band.
 */
export function clipSpan(rectangle: Rectangle, axis: Axis, low: number, high: number): [number, number] | null {
  const corners = cornersOf(rectangle);
  const [on, off] = axis === "x" ? (["x", "y"] as const) : (["y", "x"] as const);
  const isPointInBand = (point: Point) => point[on] >= low && point[on] <= high;
  const readOtherAxis = (point: Point) => point[off];
  const inside = corners.filter(isPointInBand).map(readOtherAxis);
  const cutEdgeAtBand = (point: Point, index: number) => {
    const currentPoint = corners[(index + 1) % 4];
    const cutEdgeAtLimit = (limit: number) => {
      const progress = (limit - point[on]) / (currentPoint[on] - point[on]);
      return currentPoint[on] !== point[on] && progress >= 0 && progress <= 1
        ? [point[off] + progress * (currentPoint[off] - point[off])]
        : [];
    };
    return flatMap([low, high], cutEdgeAtLimit);
  };
  const cuts = flatMap(corners, cutEdgeAtBand);
  const all = [...inside, ...cuts];
  return all.length ? [min(all) ?? 0, max(all) ?? 0] : null;
}

/** Spans (along y) of the rectangles' parts above or below [x0, x1]. */
export const across = (firstSecond: Rectangle[], x0: number, x1: number) => {
  const clipAcross = (rectangle: Rectangle) => clipSpan(rectangle, "x", x0, x1);
  return compact(map(firstSecond, clipAcross));
};
/** Spans (along x) of the rectangles' parts level with [y0, y1]. */
export const level = (firstSecond: Rectangle[], y0: number, y1: number) => {
  const clipLevel = (rectangle: Rectangle) => clipSpan(rectangle, "y", y0, y1);
  return compact(map(firstSecond, clipLevel));
};

export const boxOf = (boxes: Box[]): Box => ({
  screenX0: min(map(boxes, "screenX0")) ?? -5,
  screenX1: max(map(boxes, "screenX1")) ?? 5,
  screenY0: min(map(boxes, "screenY0")) ?? -3,
  screenY1: max(map(boxes, "screenY1")) ?? 3,
});

const isWidthAboveZeroAndHeightAboveZero = ({ width, height }: Rectangle) => width > 0 && height > 0;

/** Do two (possibly tilted) rectangles overlap by more than `slack`? Separating-axis test. */
export function overlaps(rectangle: Rectangle, otherRectangle: Rectangle, slack = 0.01) {
  const [firstCorners, secondCorners] = [cornersOf(rectangle), cornersOf(otherRectangle)];
  const separated = (axis: Point) => {
    const createFirstProjection = ({ x, y }: Point) => x * axis.x + y * axis.y;
    const firstProjections = map(firstCorners, createFirstProjection);
    const secondProjections = map(secondCorners, createFirstProjection);
    return (
      (max(firstProjections) ?? 0) <= (min(secondProjections) ?? 0) + slack ||
      (max(secondProjections) ?? 0) <= (min(firstProjections) ?? 0) + slack
    );
  };
  return (
    !some([...axes(rectangle), ...axes(otherRectangle)], separated) &&
    every([rectangle, otherRectangle], isWidthAboveZeroAndHeightAboveZero)
  );
}
