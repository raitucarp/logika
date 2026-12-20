import { filter, fromPairs, includes, isEmpty, map, size } from "lodash-es";
import type { InverseArrow, InverseTable } from "@/data/schema/inverses-lab";

/** A (possibly partial) table: key ↦ value. f maps signs to spellings, g maps spellings back to signs. */
export type Table = Record<string, string>;

/** A table f from `signs` to `spellings`. */
export interface InverseMap {
  readonly signs: string[];
  readonly spellings: string[];
  readonly forward: Table;
}

/** Arrows as a table, keeping only arrows whose tail lies in `from`. */
export const toTable = (from: string[], arrows: InverseArrow[] = []): Table => {
  const isInFrom = (arrow: InverseArrow) => includes(from, arrow.from);
  const toTableEntry = ({ from, to }: InverseArrow): [string, string] => [from, to];
  return fromPairs(map(filter(arrows, isInFrom), toTableEntry));
};

/** The forward map of a JSON table. */
export const mapOf = ({ signs, spellings, forth }: InverseTable): InverseMap => ({
  signs,
  spellings,
  forward: toTable(signs, forth),
});

/** Signs sent to spelling y (the preimage of y), in order. */
export const preimage = ({ signs, forward }: InverseMap, y: string) => {
  const isSentToSpelling = (x: string) => forward[x] === y;
  return filter(signs, isSentToSpelling);
};

/** Spellings no sign is sent to (witnesses against surjectivity). */
export const unreached = (map: InverseMap) => {
  const isEmptyPreimage = (y: string) => isEmpty(preimage(map, y));
  return filter(map.spellings, isEmptyPreimage);
};

/** Spellings reached by two or more signs (witnesses against injectivity). */
export const crowded = (map: InverseMap) => {
  const isSizeAboveOne = (y: string) => size(preimage(map, y)) > 1;
  return filter(map.spellings, isSizeAboveOne);
};

export const isInjective = (map: InverseMap) => isEmpty(crowded(map));

export const isSurjective = (map: InverseMap) => isEmpty(unreached(map));
