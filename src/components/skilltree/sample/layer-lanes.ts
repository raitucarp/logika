/**
 * Links that climb more than one row travel through lanes: one small waypoint in every row they pass. A lane belongs
 * to its source and its row, so links that leave a node together climb together as one bundle and part only where
 * their targets stand, as branches leave a trunk.
 */
import {
  drop,
  dropRight,
  filter,
  flatMap,
  fromPairs,
  includes,
  map,
  range,
  split,
  uniq,
  uniqBy,
  values,
  zip,
} from "lodash-es";
import type { GraphLink, NodeRows } from "./layered-placement";

const LANE_MARK = "~";

type NodeTest = (nodeId: string) => boolean;

export interface LanedGraph {
  /** The rows with every lane waypoint added. */
  readonly rows: NodeRows;
  /** Links between neighbouring rows only. */
  readonly segments: readonly GraphLink[];
  /** The waypoints each link passes, from its source to its target, keyed by `from>to`. */
  readonly waysByLink: Readonly<Record<string, readonly string[]>>;
}

export const linkKeyOf = ({ from, to }: GraphLink) => `${from}>${to}`;
export const isLane = (nodeId: string) => includes(nodeId, LANE_MARK);

const segmentKey = ({ from, to }: GraphLink) => `${from}>${to}`;

/** Adds the lanes for every link to the rows. */
export const addLanes = (rows: NodeRows, links: readonly GraphLink[]): LanedGraph => {
  const rowEntries = flatMap(rows, pairRowWithNodes);
  const rowOf: Readonly<Record<string, number>> = fromPairs(rowEntries);
  const waysOf = (link: GraphLink): readonly string[] => {
    const { from, to } = link;
    const laneAt = (row: number) => `${from}${LANE_MARK}${row}`;
    return [from, ...map(range(rowOf[from] + 1, rowOf[to]), laneAt), to];
  };
  const pairLinkWithWays = (link: GraphLink): [string, readonly string[]] => [linkKeyOf(link), waysOf(link)];
  const waysByLink = fromPairs(map(links, pairLinkWithWays));
  const segmentsOf = (ways: readonly string[]) => {
    const toSegment = ([from, to]: [string | undefined, string | undefined]): GraphLink => ({
      from: from ?? "",
      to: to ?? "",
    });
    return map(zip(dropRight(ways), drop(ways)), toSegment);
  };
  const segments = uniqBy(flatMap(values(waysByLink), segmentsOf), segmentKey);
  const lanesInRow = (row: number) => {
    const isLaneInRow = (nodeId: string) => isLane(nodeId) && Number(split(nodeId, LANE_MARK)[1]) === row;
    return uniq(flatMap(values(waysByLink), pickLanes(isLaneInRow)));
  };
  const withLanes = (row: readonly string[], index: number) => [...row, ...lanesInRow(index)];
  return { rows: map(rows, withLanes), segments, waysByLink };
};

function pairRowWithNodes(row: readonly string[], index: number): readonly [string, number][] {
  const pairWithRow = (nodeId: string): [string, number] => [nodeId, index];
  return map(row, pairWithRow);
}

function pickLanes(isWanted: NodeTest) {
  return function lanesOf(ways: readonly string[]) {
    return filter(ways, isWanted);
  };
}
