import { pickBy } from "lodash-es";
import { possible, type Demand, type Table } from "./rules";
import type { Dict, RoundSpec, Spec } from "./types";

/** One letter of the level: its table, its demand and the names of its pieces. */
export interface RoundInfo {
  spec: RoundSpec;
  index: number;
  table: Table;
  demand: Demand;
  /** Display name of a sign or spelling. */
  name: (id: string) => string;
  /** Shape key drawn on a sign's tile (undefined: the tile shows the sign's name). */
  glyph: (id: string) => string | undefined;
}

export const roundInfo = (spec: Spec, r: RoundSpec, index: number): RoundInfo => ({
  spec: r,
  index,
  table: { signs: r.signs, spellings: r.spellings, f: r.table },
  demand: { kind: r.demand, lain: !!r.lain },
  name: (id) => spec.names[id] ?? id,
  glyph: (id) => spec.glyphs[id],
});

/** The dictionary a letter opens with ("keep": the previous entries whose spelling and sign are still here). */
export function dictFor(r: RoundSpec, prev: Dict): Dict {
  if (r.start === "keep") return pickBy(prev, (x, y) => r.spellings.includes(y) && r.signs.includes(x));
  return { ...((r.start as Dict | undefined) ?? {}) };
}

export const canBeDone = (info: RoundInfo, before: Dict) => possible(info.table, info.demand, before);
