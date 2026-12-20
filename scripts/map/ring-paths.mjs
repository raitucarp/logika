/** Closed outline rings, simplified and smoothed into SVG path data. */
import { sum } from "lodash-es";

export const ringArea = (ring) => {
  const measureCrossProduct = ([x, y], index) => {
    const [x2, y2] = ring[(index + 1) % ring.length];
    return x * y2 - x2 * y;
  };
  return Math.abs(sum(ring.map(measureCrossProduct))) / 2;
};

/** Douglas–Peucker: drops points that sit within `epsilon` of the line through their neighbours. */
export const simplify = (points, epsilon) => {
  if (points.length < 3) return points;
  const [startX, startY] = points[0];
  const [endX, endY] = points[points.length - 1];
  const length = Math.hypot(endX - startX, endY - startY) || 1;
  const measureDistanceToLine = ([x, y]) =>
    Math.abs((endX - startX) * (startY - y) - (startX - x) * (endY - startY)) / length;
  const distances = points.map(measureDistanceToLine);
  const selectFarthestFromLine = (best, distance, index) =>
    index > 0 && index < points.length - 1 && distance > distances[best] ? index : best;
  const far = distances.reduce(selectFarthestFromLine, 1);
  return distances[far] <= epsilon
    ? [points[0], points[points.length - 1]]
    : [...simplify(points.slice(0, far + 1), epsilon).slice(0, -1), ...simplify(points.slice(far), epsilon)];
};

/** A closed ring is split at its point farthest from the start, so both halves have a real baseline. */
const simplifyRing = (ring, epsilon) => {
  const [x0, y0] = ring[0];
  const selectFarthestFromStart = (best, [x, y], index) =>
    (x - x0) ** 2 + (y - y0) ** 2 > (ring[best][0] - x0) ** 2 + (ring[best][1] - y0) ** 2 ? index : best;
  const far = ring.reduce(selectFarthestFromStart, 0);
  return [
    ...simplify(ring.slice(0, far + 1), epsilon).slice(0, -1),
    ...simplify([...ring.slice(far), ring[0]], epsilon).slice(0, -1),
  ];
};

/** Chaikin corner cutting: one pass rounds off the grid's straight steps. */
export const smooth = (ring) => {
  const cutCorner = ([x, y], index) => {
    const [x2, y2] = ring[(index + 1) % ring.length];
    return [
      [0.75 * x + 0.25 * x2, 0.75 * y + 0.25 * y2],
      [0.25 * x + 0.75 * x2, 0.25 * y + 0.75 * y2],
    ];
  };
  return ring.flatMap(cutCorner);
};

const roundToTenth = (number) => Math.round(number * 10) / 10;

const isLengthAboveTwo = (ring) => ring.length > 2;
const formatRingPoint = ([x, y]) => `${roundToTenth(x)} ${roundToTenth(y)}`;
const toClosedRingPath = (ring) => `M${ring.map(formatRingPoint).join("L")}Z`;

export const ringsToPath = (rings, { minArea = 0, epsilon = 0.5 } = {}) => {
  const isRingAreaAboveMinArea = (ring) => ringArea(ring) >= minArea;
  const smoothSimplifiedRing = (ring) => smooth(simplifyRing(ring, epsilon));
  return rings
    .filter(isRingAreaAboveMinArea)
    .map(smoothSimplifiedRing)
    .filter(isLengthAboveTwo)
    .map(toClosedRingPath)
    .join("");
};
