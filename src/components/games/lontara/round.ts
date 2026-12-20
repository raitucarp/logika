import { pickBy } from "lodash-es";
import { possible, type Demand } from "./rules";
import { type Table } from "./table-checks";
import type { Dictionary, RoundSpecification, Specification } from "./types";

/** One letter of the level: its table, its demand and the names of its pieces. */
export interface RoundInformation {
  readonly specification: RoundSpecification;
  readonly index: number;
  readonly table: Table;
  readonly demand: Demand;
  /** Display name of a sign or spelling. */
  readonly name: (id: string) => string;
  /** Shape key drawn on a sign's tile (undefined: the tile shows the sign's name). */
  readonly glyph: (id: string) => string | undefined;
}

export const roundInformation = (
  { names, glyphs }: Specification,
  round: RoundSpecification,
  index: number
): RoundInformation => ({
  specification: round,
  index,
  table: { signs: round.signs, spellings: round.spellings, spellingOf: round.table },
  demand: { kind: round.demand, lain: !!round.lain },
  name: (id) => names[id] ?? id,
  glyph: (id) => glyphs[id],
});

/** The dictionary a letter opens with ("keep": the previous entries whose spelling and sign are still here). */
export function dictionaryFor(round: RoundSpecification, previous: Dictionary): Dictionary {
  const { start, spellings } = round;
  if (start === "keep") {
    const isEntryStillUsable = (x: string, key: string) => spellings.includes(key) && round.signs.includes(x);
    return pickBy(previous, isEntryStillUsable);
  }
  return { ...(start ?? {}) };
}

export const canBeDone = ({ table, demand }: RoundInformation, before: Dictionary) => possible(table, demand, before);
