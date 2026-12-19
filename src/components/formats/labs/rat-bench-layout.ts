import { findIndex, groupBy, map, max, size, sortBy, values } from "lodash-es";
import { classKey, simplest, type RatPair } from "./rat-math";

/** Column width, the gap between glasses along a tray, and the most glasses the bench holds in a row. */
export const COL_W = 1.0;
export const ROW_D = 0.9;
export const BENCH_COLS = 4;
/** The bench's two rows (before grouping) and a tray's three slots (after) lie along z. */
const BENCH_ROWS = [-0.45, 0.45];
export const TRAY_SLOTS = 3;
export const TRAY_LEN = TRAY_SLOTS * ROW_D;
/** z of a tray's label, just in front of the tray. */
export const TRAY_TAG_Z = TRAY_LEN / 2 + 0.3;

/** One class on the bench: its simplest member, where its tray stands, and which glasses it holds. */
export interface BenchTray {
  readonly key: string;
  readonly simplest: RatPair;
  readonly x: number;
  readonly members: number[];
}

/** Where glass i stands on the bench, and where it stands once grouped on its class's tray. */
export interface BenchSpot {
  readonly pair: RatPair;
  readonly key: string;
  readonly home: { x: number; z: number };
  readonly tray: { x: number; z: number };
}

export interface BenchLayout {
  readonly spots: BenchSpot[];
  readonly trays: BenchTray[];
  /** Half-width of the table's top, covering every column used. */
  readonly halfW: number;
}

const columnX = (c: number, cols: number) => (c - (cols - 1) / 2) * COL_W;

/**
 * Lays out the glasses: on the bench in rows of four, in the order given; grouped, one tray per class, the
 * trays ordered from the weakest blend on the left to the strongest on the right (r ≤ s), each tray's glasses
 * along its length.
 */
export function benchLayout(glasses: RatPair[]): BenchLayout {
  const byClass = groupBy(map(glasses, (pair, i) => ({ pair, i, key: classKey(pair) })), "key");
  const ordered = sortBy(values(byClass), (members) => {
    const s = simplest(members[0].pair);
    return s.a / s.b;
  });
  const cols = Math.max(BENCH_COLS, size(ordered));
  const trays: BenchTray[] = map(ordered, (members, c) => ({
    key: members[0].key,
    simplest: simplest(members[0].pair),
    x: columnX(c, size(ordered)),
    members: map(members, "i"),
  }));
  const spots = map(glasses, (pair, i): BenchSpot => {
    const key = classKey(pair);
    const t = trays[findIndex(trays, { key })];
    const m = findIndex(t.members, (j) => j === i);
    const used = Math.min(TRAY_SLOTS, size(t.members));
    return {
      pair,
      key,
      home: { x: columnX(i % cols, Math.min(cols, size(glasses))), z: BENCH_ROWS[Math.floor(i / cols) % 2] },
      tray: { x: t.x, z: (m - (used - 1) / 2) * ROW_D },
    };
  });
  const widest = max([size(trays), Math.min(cols, size(glasses))]) ?? 1;
  return { spots, trays, halfW: (widest * COL_W) / 2 + 0.25 };
}
