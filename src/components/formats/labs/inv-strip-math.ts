import { filter, findIndex, map, zipWith } from "lodash-es";
import type { InvStripTable } from "@/data/schema/inverses-lab";
import { mapOf, toTable } from "./inv-math";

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

/**
 * Forth: the lontar strip goes A → B by f, then back by g (tests g ∘ f = Id_A on its signs).
 * Back: Daeng Mappe's letter goes B → A by g, then back by f (tests f ∘ g = Id_B on its spellings).
 */
export function stripTrip(t: InvStripTable, dir: StripDirection): StripTrip {
  const { f } = mapOf(t);
  const g = toTable(t.spellings, t.back);
  const source = dir === "forth" ? t.word : t.letter;
  const [first, second] = dir === "forth" ? [f, g] : [g, f];
  const middle = map(source, (a) => first[a]);
  const result = map(middle, (b) => (b === undefined ? undefined : second[b]));
  const home = zipWith(source, result, (a, c) => a === c);
  const kinds = dir === "forth"
    ? { source: "sign" as const, middle: "spelling" as const, result: "sign" as const }
    : { source: "spelling" as const, middle: "sign" as const, result: "spelling" as const };
  return { source, middle, result, home, kinds };
}

/** Place of the first tile that came back different, or -1. */
export const firstLost = ({ home }: StripTrip) => findIndex(home, (isOk) => !isOk);

/** How many tiles came home. */
export const homeCount = ({ home }: StripTrip) => filter(home, Boolean).length;
