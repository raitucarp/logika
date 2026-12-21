/** Marching squares: turns a sampled field into closed outline rings. */
import { range } from "lodash-es";

// For each corner case, the pairs of cell edges a contour crosses (t, r, b, l = top, right, bottom, left).
const CASES = {
  1: [["l", "b"]],
  2: [["b", "r"]],
  3: [["l", "r"]],
  4: [["t", "r"]],
  6: [["t", "b"]],
  7: [["l", "t"]],
  8: [["l", "t"]],
  9: [["t", "b"]],
  11: [["t", "r"]],
  12: [["l", "r"]],
  13: [["b", "r"]],
  14: [["l", "b"]],
};
// Saddles: [centre below level, centre above level]; the centre decides which corners stay joined.
const SADDLE = {
  5: [
    [
      ["l", "b"],
      ["t", "r"],
    ],
    [
      ["l", "t"],
      ["b", "r"],
    ],
  ],
  10: [
    [
      ["l", "t"],
      ["b", "r"],
    ],
    [
      ["l", "b"],
      ["t", "r"],
    ],
  ],
};

/** Every closed ring where `field` crosses `level`, in world units. */
export const traceRings = (grid, field, level) => {
  const { columnCount, rowCount, step } = grid;
  const at = (column, row) =>
    column <= 0 || row <= 0 || column >= columnCount - 1 || row >= rowCount - 1
      ? -9
      : field[row * columnCount + column];
  const cross = (startValue, endValue) => (level - startValue) / (endValue - startValue);
  const point = (column, row, side) => {
    const [first, second, third, fourth] = [
      at(column, row),
      at(column + 1, row),
      at(column + 1, row + 1),
      at(column, row + 1),
    ];
    const [x, y] = [column * step, row * step];
    return {
      t: [`h${row * columnCount + column}`, x + cross(first, second) * step, y],
      b: [`h${(row + 1) * columnCount + column}`, x + cross(fourth, third) * step, y + step],
      l: [`v${row * columnCount + column}`, x, y + cross(first, fourth) * step],
      r: [`v${row * columnCount + column + 1}`, x + step, y + cross(second, third) * step],
    }[side];
  };
  const createSegment = (index) => {
    const traceCellSegments = (row) => {
      const [first, second, third, fourth] = [
        at(index, row),
        at(index + 1, row),
        at(index + 1, row + 1),
        at(index, row + 1),
      ];
      const caseIndex = (first > level) * 8 + (second > level) * 4 + (third > level) * 2 + (fourth > level);
      const pairs = SADDLE[caseIndex]
        ? SADDLE[caseIndex][(first + second + third + fourth) / 4 > level ? 1 : 0]
        : (CASES[caseIndex] ?? []);
      const toCrossingSegment = ([firstSide, secondSide]) => [
        point(index, row, firstSide),
        point(index, row, secondSide),
      ];
      return pairs.map(toCrossingSegment);
    };
    return range(rowCount - 1).flatMap(traceCellSegments);
  };
  const segments = range(columnCount - 1).flatMap(createSegment);
  return stitch(segments);
};

const listSegmentEndpoints = ([startPoint, endPoint]) => [
  [startPoint[0], [startPoint[1], startPoint[2]]],
  [endPoint[0], [endPoint[1], endPoint[2]]],
];
const linkSegmentEnds = (neighborsByKey, [[firstKey], [secondKey]]) =>
  neighborsByKey
    .set(firstKey, [...(neighborsByKey.get(firstKey) ?? []), secondKey])
    .set(secondKey, [...(neighborsByKey.get(secondKey) ?? []), firstKey]);
const isLengthAboveThree = (ring) => ring.length > 3;

/** Joins segments that share an edge point into closed rings. */
const stitch = (segments) => {
  const position = new Map(segments.flatMap(listSegmentEndpoints));
  const adjacent = segments.reduce(linkSegmentEnds, new Map());
  const seen = new Set();
  /** Follows unvisited neighbours from one point and returns the points in walking order. */
  const walk = (previous, current) => {
    if (!current || seen.has(current)) return [];
    seen.add(current);
    const isUnvisitedNeighbor = (key) => key !== previous && !seen.has(key);
    const next = (adjacent.get(current) ?? []).find(isUnvisitedNeighbor);
    return [position.get(current), ...walk(current, next)];
  };
  const isUnvisitedKey = (key) => !seen.has(key);
  const walkUnseenRing = (key) => walk(null, key);
  return [...adjacent.keys()].filter(isUnvisitedKey).map(walkUnseenRing).filter(isLengthAboveThree);
};
