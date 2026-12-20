import { findIndex, groupBy, map, max, size, sortBy, values } from "lodash-es";
import { classKey, simplest, type RationalPair } from "./rational-math";

interface Members {
  pair: RationalPair;
  index: number;
  key: string;
}

/** Column width, the gap between glasses along a tray, and the most glasses the bench holds in a row. */
export const COLUMN_WIDTH = 1.0;
export const ROW_DEPTH = 0.9;
export const BENCH_COLUMNS = 4;
/** The bench's two rows (before grouping) and a tray's three slots (after) lie along z. */
const BENCH_ROWS = [-0.45, 0.45];
export const TRAY_SLOTS = 3;
export const TRAY_LENGTH = TRAY_SLOTS * ROW_DEPTH;
/** z of a tray's label, just in front of the tray. */
export const TRAY_TAG_Z = TRAY_LENGTH / 2 + 0.3;

/** One class on the bench: its simplest member, where its tray stands, and which glasses it holds. */
export interface BenchTray {
  readonly key: string;
  readonly simplest: RationalPair;
  readonly x: number;
  readonly members: number[];
}

/** Where glass i stands on the bench, and where it stands once grouped on its class's tray. */
export interface BenchSpot {
  readonly pair: RationalPair;
  readonly key: string;
  readonly home: { x: number; z: number };
  readonly tray: { x: number; z: number };
}

export interface BenchLayout {
  readonly spots: BenchSpot[];
  readonly trays: BenchTray[];
  /** Half-width of the table's top, covering every column used. */
  readonly halfWidth: number;
}

const columnX = (column: number, columns: number) => (column - (columns - 1) / 2) * COLUMN_WIDTH;

/**
 * Lays out the glasses: on the bench in rows of four, in the order given; grouped, one tray per class, the
 * trays ordered from the weakest blend on the left to the strongest on the right (r ≤ s), each tray's glasses
 * along its length.
 */
export function benchLayout(glasses: RationalPair[]): BenchLayout {
  const describeGlass = (pair: RationalPair, index: number) => ({ pair, index, key: classKey(pair) });
  const byClass = groupBy(map(glasses, describeGlass), "key");
  const measureBlendStrength = (members: Members[]) => {
    const pair = simplest(members[0].pair);
    return pair.numerator / pair.denominator;
  };
  const ordered = sortBy(values(byClass), measureBlendStrength);
  const columns = Math.max(BENCH_COLUMNS, size(ordered));
  const createTray = (members: Members[], index: number) => ({
    key: members[0].key,
    simplest: simplest(members[0].pair),
    x: columnX(index, size(ordered)),
    members: map(members, "index"),
  });
  const trays: BenchTray[] = map(ordered, createTray);
  const createSpot = (pair: RationalPair, index: number): BenchSpot => {
    const key = classKey(pair);
    const tray = trays[findIndex(trays, { key })];
    const isMemberOfIndex = (member: number) => member === index;
    const slot = findIndex(tray.members, isMemberOfIndex);
    const used = Math.min(TRAY_SLOTS, size(tray.members));
    return {
      pair,
      key,
      home: {
        x: columnX(index % columns, Math.min(columns, size(glasses))),
        z: BENCH_ROWS[Math.floor(index / columns) % 2],
      },
      tray: { x: tray.x, z: (slot - (used - 1) / 2) * ROW_DEPTH },
    };
  };
  const spots = map(glasses, createSpot);
  const widest = max([size(trays), Math.min(columns, size(glasses))]) ?? 1;
  return { spots, trays, halfWidth: (widest * COLUMN_WIDTH) / 2 + 0.25 };
}
