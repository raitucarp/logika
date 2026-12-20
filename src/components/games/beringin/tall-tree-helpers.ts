import { isNumber, map, mapValues, max, min, range } from "lodash-es";

export interface Shape {
  readonly x: Record<string, number>;
  /** Left and right ends of the subtree on each level below its top. */
  readonly leftEdges: number[];
  readonly rightEdges: number[];
}

export const shifted = (shape: Shape, by: number): Shape => {
  const shiftColumn = (x: number) => x + by;
  return {
    x: mapValues(shape.x, shiftColumn),
    leftEdges: map(shape.leftEdges, shiftColumn),
    rightEdges: map(shape.rightEdges, shiftColumn),
  };
};

export const placeSubtreeBeside = (accumulator: Shape, shape: Shape) => {
  const { leftEdges } = accumulator;
  const measureOutlineOverlap = (index: number) => accumulator.rightEdges[index] - shape.leftEdges[index];
  const by =
    max(map(range(Math.min(accumulator.rightEdges.length, shape.leftEdges.length)), measureOutlineOverlap)) ?? 0;
  const currentShape = shifted(shape, by);
  const deep = range(Math.max(leftEdges.length, currentShape.leftEdges.length));
  const findLeftmostEdge = (level: number) =>
    min([leftEdges[level], currentShape.leftEdges[level]].filter(isNumber)) ?? 0;
  const findRightmostEdge = (level: number) =>
    max([accumulator.rightEdges[level], currentShape.rightEdges[level]].filter(isNumber)) ?? 0;
  return {
    x: { ...accumulator.x, ...currentShape.x },
    leftEdges: map(deep, findLeftmostEdge),
    rightEdges: map(deep, findRightmostEdge),
  };
};
