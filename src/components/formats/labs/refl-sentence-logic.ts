import { compact, find, includes, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ReflRowStatus, ReflTile } from "@/data/schema/reflections-lab";

/** Resolve the row of tile ids into tiles (unknown ids are dropped). */
export const rowTiles = (tiles: ReflTile[], ids: string[]) => compact(map(ids, (id) => find(tiles, { id })));

/**
 * A row says something only in the shape name–predicate–name: the predicate is what claims the
 * names stand in a relation. A row of names alone is a list; a predicate out of place is a fragment.
 */
export const rowStatus = (row: ReflTile[]): ReflRowStatus => {
  const signature = join(map(row, ({ kind }) => (kind === "name" ? "n" : "p")), "");
  return match(signature)
    .with("", () => "empty" as const)
    .with("npn", () => "sentence" as const)
    .when((sig) => !includes(sig, "p"), () => "names" as const)
    .otherwise(() => "broken" as const);
};

/** Remove the tile at one position of the row. */
export const dropAt = (ids: string[], index: number) => ids.filter((_, i) => i !== index);
