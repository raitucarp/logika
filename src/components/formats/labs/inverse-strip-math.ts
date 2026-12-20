import { filter, findIndex, map, zipWith } from "lodash-es";
import type { InverseStripTable } from "@/data/schema/inverses-lab";
import { mapOf, toTable } from "./inverse-map";

export type StripDirection = "forth" | "back";
export type TileKind = "sign" | "spelling";

/** One run of the scribe's table: the strip, its translation, and what came back. */
export interface StripTrip {
  readonly source: string[];
  readonly middle: (string | undefined)[];
  readonly result: (string | undefined)[];
  /** Per place: did the tile come back as itself? */
  readonly home: boolean[];
  readonly kinds: { source: TileKind; middle: TileKind; result: TileKind };
}

const isReturnedHome = (sourceEntry: string, returnedEntry: string | undefined) => sourceEntry === returnedEntry;

/**
 * Forth: the lontar strip goes A → B by f, then back by g (tests g ∘ f = Id_A on its signs).
 * Back: Daeng Mappe's letter goes B → A by g, then back by f (tests f ∘ g = Id_B on its spellings).
 */
export function stripTrip(table: InverseStripTable, direction: StripDirection): StripTrip {
  const { forward } = mapOf(table);
  const secondTable = toTable(table.spellings, table.back);
  const source = direction === "forth" ? table.word : table.letter;
  const [first, second] = direction === "forth" ? [forward, secondTable] : [secondTable, forward];
  const applyFirstTable = (sourceEntry: string) => first[sourceEntry];
  const middle = map(source, applyFirstTable);
  const applySecondTable = (middleEntry: string) => (middleEntry === undefined ? undefined : second[middleEntry]);
  const result = map(middle, applySecondTable);
  const home = zipWith(source, result, isReturnedHome);
  const kinds =
    direction === "forth"
      ? { source: "sign" as const, middle: "spelling" as const, result: "sign" as const }
      : { source: "spelling" as const, middle: "sign" as const, result: "spelling" as const };
  return { source, middle, result, home, kinds };
}

const isNotOk = (isOk: boolean) => !isOk;

/** Place of the first tile that came back different, or -1. */
export const firstLost = ({ home }: StripTrip) => findIndex(home, isNotOk);

/** How many tiles came home. */
export const homeCount = ({ home }: StripTrip) => filter(home, Boolean).length;
