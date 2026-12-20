import { indexOf, map, zip } from "lodash-es";

export interface Pair {
  x: string;
  y: string;
}

export const CHAIN_VIEW = "0 0 880 330";

export const HUE = {
  lake: "#13202e",
  firstFunction: "#49B6C6",
  secondFunction: "#F06449",
  gold: "#EBC163",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.45)",
  sago: "#E9DCC0",
};

const createPair = ([x, y]: [string | undefined, string | undefined]) => ({ x: x ?? "", y: y ?? "" });

/** A function written as two comma lists in the stage labels: the members and their values. */
export const pairsOf = (domain: string[], values: string[]) => map(zip(domain, values), createPair);

/** Height of member `id` in a column of a chain whose tallest column has `rows` members. */
export const rowY = (rows: number, column: string[], id: string, top: number, gap: number) =>
  top + ((rows - column.length) * gap) / 2 + indexOf(column, id) * gap;

export interface MiniChainProps {
  readonly uniqueIdentifier: string;
  readonly x: number;
  readonly y: number;
  /** Distance between the columns A, B, C. */
  readonly span: number;
  readonly gap: number;
  readonly first: string[];
  readonly second: string[];
  readonly third: string[];
  readonly firstPairs: { x: string; y: string }[];
  readonly secondPairs: { x: string; y: string }[];
  readonly titles: readonly [string | undefined, string | undefined, string | undefined];
  readonly firstProgress: number;
  readonly secondProgress: number;
  /** Fade of the faint f and g arrows once the direct arrows take over (1 = full). */
  readonly fade?: number;
  /** Members of C lit in gold. */
  readonly litThird?: string[];
  /** Members of A whose two arrows are drawn in gold. */
  readonly litFirst?: string[];
}

export const MINI_CHAIN = {
  arrowLine: { pathLength: 1, strokeDasharray: "1", strokeWidth: "2.6", fill: "none" },
  columnTitle: { textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  columnOval: { rx: 26, fill: "none", stroke: HUE.muted, strokeWidth: "1.4" },
  memberDot: { r: 14, strokeWidth: "2" },
  memberText: { textAnchor: "middle", fontSize: "14", fontWeight: "bold" },
} as const;
