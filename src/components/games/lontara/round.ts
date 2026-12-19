import { pickBy } from "lodash-es";
import { possible, type Demand, type Table } from "./rules";
import type { Dict, RoundSpec, Spec } from "./types";

/** One letter of the level: its table, its demand and the names of its pieces. */
export interface RoundInfo {
  readonly spec: RoundSpec;
  readonly index: number;
  readonly table: Table;
  readonly demand: Demand;
  /** Display name of a sign or spelling. */
  readonly name: (id: string) => string;
  /** Shape key drawn on a sign's tile (undefined: the tile shows the sign's name). */
  readonly glyph: (id: string) => string | undefined;
}

export const roundInfo = ({ names, glyphs }: Spec, round: RoundSpec, index: number): RoundInfo => ({
  spec: round,
  index,
  table: { signs: round.signs, spellings: round.spellings, f: round.table },
  demand: { kind: round.demand, lain: !!round.lain },
  name: (id) => names[id] ?? id,
  glyph: (id) => glyphs[id],
});

/** The dictionary a letter opens with ("keep": the previous entries whose spelling and sign are still here). */
export function dictFor(round: RoundSpec, previous: Dict): Dict {
  const { start, spellings } = round;
  if (start === "keep") return pickBy(previous, (x, key) => spellings.includes(key) && round.signs.includes(x));
  return { ...(start ?? {}) };
}

export const canBeDone = ({ table, demand }: RoundInfo, before: Dict) => possible(table, demand, before);
