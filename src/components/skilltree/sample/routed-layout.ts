/**
 * Lays out a graph that grows upward and routes every link: rows from the bottom, lanes for links that climb several
 * rows, places that keep each node's words clear, and for every link the points it passes from source to target.
 */
import { flatMap, fromPairs, head, last, map, slice } from "lodash-es";
import { extentOf, placeAcross, type Reach, type ReachOf } from "./across-placement";
import type { Point } from "./ink-shapes";
import { addLanes, isLane, linkKeyOf } from "./layer-lanes";
import { tuckLanes, type LaneBounds } from "./lane-tuck";
import { rowsOf, type GraphLink, type NodeRows, type RowLimits } from "./layered-placement";
import { orderRows } from "./row-order";

const ORIGIN: Point = { x: 0, y: 0 };
/** How far beyond the outermost stamps a bundle of strokes may run. */
const LANE_MARGIN = 20;

export interface RoutedSpecification {
  readonly nodeIds: readonly string[];
  readonly links: readonly GraphLink[];
  readonly reachOf: ReachOf;
  /** The room a lane needs to either side. */
  readonly laneReach: number;
  readonly rowGap: number;
  /** The least room between two neighbours' reaches, and between lanes. */
  readonly gap: number;
  readonly laneGap: number;
  /** The width the rows should stay within, when they can. */
  readonly width: number;
  /** Room kept free around the drawing: [above, right, below, left]. */
  readonly room: readonly [number, number, number, number];
  readonly limits?: RowLimits;
}

export interface RoutedLayout {
  readonly width: number;
  readonly height: number;
  readonly rows: NodeRows;
  readonly points: Readonly<Record<string, Point>>;
  /** The points a link passes, its source first and its target last. */
  readonly routeOf: (link: GraphLink) => readonly Point[];
}

/** Lays out and routes the graph. */
export const routeLayers = (specification: RoutedSpecification): RoutedLayout => {
  const { nodeIds, links, reachOf, laneReach, rowGap, gap, laneGap, width: wanted, room, limits } = specification;
  const [above, right, below, left] = room;
  const laneSpan: Reach = { left: laneReach, right: laneReach };
  const reachWithLanes = (nodeId: string) => (isLane(nodeId) ? laneSpan : reachOf(nodeId));
  const laned = addLanes(rowsOf(nodeIds, links, limits), links);
  const spacing = { gap, laneGap, isLane, width: wanted };
  const placeRows = (rows: NodeRows, laneBounds?: LaneBounds) =>
    placeAcross(rows, laned.segments, reachWithLanes, { ...spacing, laneBounds });
  const { rows, places } = tuckLanes(orderRows(laned.rows, laned.segments), placeRows, reachOf, isLane, LANE_MARGIN);
  const extent = extentOf(rows, places, reachWithLanes);
  const width = extent.right - extent.left + left + right;
  const height = above + below + Math.max(0, rows.length - 1) * rowGap;
  const pointsOfRow = (row: readonly string[], index: number) => {
    const y = height - below - index * rowGap;
    const pairWithPoint = (nodeId: string): [string, Point] => [nodeId, { x: places[nodeId] - extent.left + left, y }];
    return map(row, pairWithPoint);
  };
  const points = fromPairs(flatMap(rows, pointsOfRow));
  const readPoint = (nodeId: string) => points[nodeId];
  const routeOf = (link: GraphLink) => map(laned.waysByLink[linkKeyOf(link)], readPoint);
  return { width, height, rows, points, routeOf };
};

/** How a stroke leaves its source, arrives at its target, and how far above and below a row it keeps straight. */
export interface StrokeClearance {
  readonly leave: number;
  readonly arrive: number;
  /** Half the height of a row's band of nodes and words, where strokes run only straight up. */
  readonly band: number;
  /** How far the stroke climbs straight into its target, when that differs from the band. */
  readonly rise?: number;
}

/**
 * The stations a brush passes along a route: straight up out of the source, straight through every lane's row, and
 * straight up into the target, so its bends fall in the open space between rows and never across a node's words.
 */
export const stationsAlong = (route: readonly Point[], clearance: StrokeClearance): readonly Point[] => {
  const { leave, arrive, band, rise = band } = clearance;
  const source = head(route) ?? ORIGIN;
  const target = last(route) ?? ORIGIN;
  const lanes = slice(route, 1, -1);
  const throughLane = ({ x, y }: Point) => [
    { x, y: y + band },
    { x, y: y - band },
  ];
  const leaving = band > leave ? [{ x: source.x, y: source.y - band }] : [];
  const arriving = rise > arrive ? [{ x: target.x, y: target.y + rise }] : [];
  return [
    { x: source.x, y: source.y - leave },
    ...leaving,
    ...flatMap(lanes, throughLane),
    ...arriving,
    { x: target.x, y: target.y + arrive },
  ];
};
