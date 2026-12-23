/**
 * The narrow layout for phones: every node in one column, the first at the bottom, its words to its right across the
 * whole width. A link between neighbouring rows climbs straight up; a longer one steps left into a gutter, climbs there
 * beside the others from the same node, and steps back in at its target. A link to a node outside the column ends at
 * the top of the gutter, where the list of what it feeds begins.
 */
import {
  concat,
  drop,
  filter,
  find,
  flatMap,
  fromPairs,
  groupBy,
  keys,
  map,
  max,
  range,
  reduce,
  sortBy,
  take,
} from "lodash-es";
import { bendLine, brushAlong, brushStroke, type BrushWidths, type Point } from "./ink-shapes";
import { rowsOf, type GraphLink } from "./layered-placement";

export interface ColumnSpecification {
  readonly nodeIds: readonly string[];
  readonly links: readonly GraphLink[];
  /** Half of a node's height and width. */
  readonly halfOf: (nodeId: string) => number;
  readonly rowGap: number;
  readonly laneGap: number;
  readonly room: { readonly above: number; readonly below: number; readonly left: number };
}

export interface ColumnLayout {
  readonly columnX: number;
  readonly height: number;
  readonly points: Readonly<Record<string, Point>>;
  readonly outlineOf: (link: GraphLink, widths: BrushWidths, seed: number) => string;
}

interface LaneTaking {
  readonly endsByLane: readonly number[];
  readonly laneOf: Readonly<Record<string, number>>;
}

const ONE_PER_ROW = { capacity: 1, lowestRowOf: () => 0 } as const;
const CORNER = 6;
const STEP = 6;

/** Points evenly along a straight line, so the brush presses evenly along it. */
const lineBetween = (from: Point, to: Point): readonly Point[] => {
  const steps = Math.max(2, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / STEP));
  const pointAt = (step: number) => ({
    x: from.x + ((to.x - from.x) * step) / steps,
    y: from.y + ((to.y - from.y) * step) / steps,
  });
  return map(range(steps + 1), pointAt);
};

/** Lays out the column and its gutter. */
export const layOutColumn = (specification: ColumnSpecification): ColumnLayout => {
  const { nodeIds, links, halfOf, rowGap, laneGap, room } = specification;
  const isInColumn = new Set(nodeIds);
  const inside = filter(links, isLinkInColumn);
  const rows = rowsOf(nodeIds, inside, ONE_PER_ROW);
  const rowOf: Readonly<Record<string, number>> = fromPairs(flatMap(rows, pairRowWithNodes));
  const topRow = rows.length;
  const targetRow = ({ to }: GraphLink) => (isInColumn.has(to) ? rowOf[to] : topRow);
  const isLong = (link: GraphLink) => !isInColumn.has(link.to) || targetRow(link) - rowOf[link.from] > 1;
  const longBySource = groupBy(filter(links, isLong), "from");
  const reachOfSource = (source: string) => max(map(longBySource[source], targetRow)) ?? rowOf[source];
  const takeLane = ({ endsByLane, laneOf }: LaneTaking, source: string): LaneTaking => {
    const isFree = (lane: number) => endsByLane[lane] < rowOf[source];
    const lane = find(range(endsByLane.length), isFree) ?? endsByLane.length;
    const ends = [...take(endsByLane, lane), reachOfSource(source), ...drop(endsByLane, lane + 1)];
    return { endsByLane: ends, laneOf: { ...laneOf, [source]: lane } };
  };
  const sources = sortBy(keys(longBySource), readRow);
  const { endsByLane, laneOf } = reduce(sources, takeLane, { endsByLane: [], laneOf: {} });
  const widestHalf = max(map(nodeIds, halfOf)) ?? 0;
  const gutterRight = room.left + endsByLane.length * laneGap + 4;
  const columnX = gutterRight + 6 + widestHalf;
  const height = room.above + room.below + Math.max(0, topRow - 1) * rowGap;
  const yOfRow = (row: number) => height - room.below - row * rowGap;
  const pairWithPoint = (nodeId: string): [string, Point] => [nodeId, { x: columnX, y: yOfRow(rowOf[nodeId]) }];
  const points = fromPairs(map(nodeIds, pairWithPoint));
  const outlineOf = (link: GraphLink, widths: BrushWidths, seed: number) => {
    const { from, to } = link;
    const start = points[from];
    if (!isLong(link)) {
      const end = points[to];
      const stations = [
        { x: columnX, y: start.y - halfOf(from) },
        { x: columnX, y: end.y + halfOf(to) },
      ];
      return brushStroke(stations, widths, seed);
    }
    const laneX = gutterRight - (laneOf[from] + 0.5) * laneGap;
    const leaving = { x: start.x - halfOf(from), y: start.y };
    const climbFrom = { x: laneX, y: start.y - CORNER };
    const outward = concat(
      lineBetween(leaving, { x: laneX + CORNER, y: start.y }),
      bendLine({ x: laneX + CORNER, y: start.y }, { x: laneX, y: start.y }, climbFrom)
    );
    if (!isInColumn.has(to))
      return brushAlong([...outward, ...lineBetween(climbFrom, { x: laneX, y: 2 })], widths, seed);
    const end = points[to];
    const climbTo = { x: laneX, y: end.y + CORNER };
    const turnIn = bendLine(climbTo, { x: laneX, y: end.y }, { x: laneX + CORNER, y: end.y });
    const arriving = lineBetween({ x: laneX + CORNER, y: end.y }, { x: end.x - halfOf(to), y: end.y });
    return brushAlong([...outward, ...lineBetween(climbFrom, climbTo), ...turnIn, ...arriving], widths, seed);
  };
  return { columnX, height, points, outlineOf };
  function isLinkInColumn({ from, to }: GraphLink) {
    return isInColumn.has(from) && isInColumn.has(to);
  }
  function readRow(nodeId: string) {
    return rowOf[nodeId];
  }
};

function pairRowWithNodes(row: readonly string[], index: number): readonly [string, number][] {
  const pairWithRow = (nodeId: string): [string, number] => [nodeId, index];
  return map(row, pairWithRow);
}
