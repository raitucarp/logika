import { filter, find, fromPairs, includes, indexOf, map, reduce, replace, toPairs, uniq } from "lodash-es";
import type { FunctionKindArrow } from "@/data/schema/function-kinds-lab";

interface IsLengthAboveOneInput {
  dancers: string[];
}

/** A function from dancers to mats: every dancer id maps to exactly one mat id. */
export type Assignment = Record<string, string>;

/** A mat that holds more than one dancer: the witness that f is not injective. */
export interface SharedMaterial {
  readonly seat: string;
  readonly dancers: string[];
}

export interface KindVerdict {
  readonly isSurjective: boolean;
  readonly isInjective: boolean;
  readonly isBijective: boolean;
  /** Mats of the codomain no dancer kneels on (witnesses against surjectivity). */
  readonly emptySeats: string[];
  readonly shared: SharedMaterial[];
}

/** Arrows from JSON as an assignment; arrows from dancers outside the domain are dropped. */
export const fromArrows = (dancers: string[], arrows: FunctionKindArrow[]): Assignment => {
  const isInDancers = ({ from }: FunctionKindArrow) => includes(dancers, from);
  const createFromArrow = ({ from, to }: FunctionKindArrow): [string, string] => [from, to];
  return fromPairs(map(filter(arrows, isInDancers), createFromArrow));
};

/** The assignment as arrows, in the order of the dancers. */
export const toArrows = (dancers: string[], assignment: Assignment): FunctionKindArrow[] => {
  const isSeated = (dancer: string) => assignment[dancer] !== undefined;
  const createToArrow = (dancer: string) => ({ from: dancer, to: assignment[dancer] });
  return map(filter(dancers, isSeated), createToArrow);
};

/** Dancers kneeling on one mat (the preimage of that mat), in row order. */
export const dancersOn = (dancers: string[], assignment: Assignment, seat: string) => {
  const kneelsOnSeat = (dancer: string) => assignment[dancer] === seat;
  return filter(dancers, kneelsOnSeat);
};

/** ran f: the mats someone kneels on, in the order of the mats. */
export const rangeOf = (dancers: string[], seats: string[], assignment: Assignment) => {
  const isLengthAboveZero = (seat: string) => dancersOn(dancers, assignment, seat).length > 0;
  return filter(seats, isLengthAboveZero);
};

const isLengthAboveOne = ({ dancers }: IsLengthAboveOneInput) => dancers.length > 1;

/** Surjective: every mat holds someone. Injective: no mat holds two. Bijective: both. */
export function classify(dancers: string[], seats: string[], assignment: Assignment): KindVerdict {
  const isLengthOfZero = (seat: string) => dancersOn(dancers, assignment, seat).length === 0;
  const emptySeats = filter(seats, isLengthOfZero);
  const describeSeat = (seat: string) => ({ seat, dancers: dancersOn(dancers, assignment, seat) });
  const shared = filter(map(seats, describeSeat), isLengthAboveOne);
  const isSurjective = emptySeats.length === 0;
  const isInjective = shared.length === 0;
  return { isSurjective, isInjective, isBijective: isSurjective && isInjective, emptySeats, shared };
}

/** Dancer i kneels on mat i mod |B|: the fairest row there is (no mat gets a second dancer while one is empty). */
export const roundRobin = (dancers: string[], seats: string[]): Assignment => {
  const assignSeatInTurn = (dancer: string, index: number): [string, string] => [dancer, seats[index % seats.length]];
  return fromPairs(map(dancers, assignSeatInTurn));
};

/** Moves one dancer on to the next mat of the row (wrapping round). */
export function nextSeat(seats: string[], assignment: Assignment, dancer: string): Assignment {
  const at = indexOf(seats, assignment[dancer]);
  return { ...assignment, [dancer]: seats[(at + 1) % seats.length] };
}

/** Puts a dancer on a given mat. */
export const assignSeat = (assignment: Assignment, dancer: string, seat: string): Assignment => ({
  ...assignment,
  [dancer]: seat,
});

/**
 * Keeps an assignment a function after the sets change: dancers that left are dropped,
 * new dancers and dancers whose mat was rolled away kneel on the first mat.
 */
export function refit(dancers: string[], seats: string[], assignment: Assignment): Assignment {
  const keepSeatOrTakeFirst = (dancer: string): [string, string] => [
    dancer,
    includes(seats, assignment[dancer]) ? assignment[dancer] : seats[0],
  ];
  return fromPairs(map(dancers, keepSeatOrTakeFirst));
}

const fillPlaceholder = (accumulator: string, [slotName, slotValue]: [string, string | number]) =>
  replace(accumulator, new RegExp(`\\{\\{${slotName}\\}\\}`, "g"), String(slotValue));

/** Fills `{{slot}}` placeholders of a template. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), fillPlaceholder, template);

/** KaTeX of a finite set of symbols, e.g. `\{1, 2\}`; empty set as `\emptyset`. */
export const setTex = (ids: string[]) => (ids.length === 0 ? "\\emptyset" : `\\{${uniq(ids).join(", ")}\\}`);

interface Member {
  id: string;
  name: string;
}

/** Name of a member, falling back to its symbol. */
export const nameOf = (members: Member[], id: string) => find(members, { id })?.name ?? id;
