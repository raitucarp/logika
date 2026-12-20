import { every, filter, map, sortBy, uniq } from "lodash-es";
import { match, P } from "ts-pattern";
import type { AltarRule, ItemKey } from "./types";

export const setId = (items: ItemKey[]) => sortBy(uniq(items)).join("|");

/** How many trays hold different subsets. */
export const distinctTrays = (trays: ItemKey[][]) => uniq(map(trays, setId)).length;

export interface AltarFacts {
  readonly rule: AltarRule;
  readonly items: ItemKey[];
}

const isNotKuasa = ({ rule }: AltarFacts) => rule !== "kuasa";

const isLengthAboveZero = ({ items }: AltarFacts) => items.length > 0;

/** Exit opens when every offering altar is filled and all trays differ. */
export function exitOpen(altars: AltarFacts[]): boolean {
  const trays = filter(altars, { rule: "kuasa" });
  const offerings = filter(altars, isNotKuasa);
  return every(offerings, isLengthAboveZero) && distinctTrays(map(trays, "items")) === trays.length;
}

const whenTidyAndMistakesZero = () => 3 as const;

const isNearlyFlawless = (mistakeCount: number) => mistakeCount <= 1;

const whenCloseAndWithMistakes = () => 2 as const;

const otherwiseOneStar = () => 1 as const;

/** Stars: 3 for par with no mistakes, 2 for a little slack, else 1. */
export function starsFor(moves: number, parent: number, mistakes: number): 1 | 2 | 3 {
  return match({ isTidy: moves <= parent, isClose: moves <= Math.ceil(parent * 1.35), mistakes })
    .with({ isTidy: true, mistakes: 0 }, whenTidyAndMistakesZero)
    .with({ isClose: true, mistakes: P.when(isNearlyFlawless) }, whenCloseAndWithMistakes)
    .otherwise(otherwiseOneStar);
}
