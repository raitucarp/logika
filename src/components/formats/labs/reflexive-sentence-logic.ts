import { compact, find, includes, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ReflexiveRowStatus, ReflexiveTile } from "@/data/schema/reflections-lab";

/** Resolve the row of tile ids into tiles (unknown ids are dropped). */
export const rowTiles = (tiles: ReflexiveTile[], ids: string[]) => {
  const findId = (id: string) => find(tiles, { id });
  return compact(map(ids, findId));
};

const whenRowEmpty = () => "empty" as const;
const whenNamePredicateName = () => "sentence" as const;
const hasNoPredicate = (signature: string) => !includes(signature, "p");
const whenNamesOnly = () => "names" as const;
const otherwiseBroken = () => "broken" as const;

/**
 * A row says something only in the shape name–predicate–name: the predicate is what claims the
 * names stand in a relation. A row of names alone is a list; a predicate out of place is a fragment.
 */
export const rowStatus = (row: ReflexiveTile[]): ReflexiveRowStatus => {
  const writeKindLetter = ({ kind }: ReflexiveTile) => (kind === "name" ? "n" : "p");
  const signature = join(map(row, writeKindLetter), "");
  return match(signature)
    .with("", whenRowEmpty)
    .with("npn", whenNamePredicateName)
    .when(hasNoPredicate, whenNamesOnly)
    .otherwise(otherwiseBroken);
};

/** Remove the tile at one position of the row. */
export const dropAt = (ids: string[], index: number) => {
  const isNotIndex = (_: string, otherIndex: number) => otherIndex !== index;
  return ids.filter(isNotIndex);
};
