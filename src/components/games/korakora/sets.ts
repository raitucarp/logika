import { compact, constant, includes, map, split, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import type { SetKind } from "./types";

/**
 * The elements of the fleets as plain strings: integers ("-3", "0", "7"),
 * pairs ("2,1" for ⟨2, 1⟩), sets of numbers ("{}", "{0,1}", and endless ones
 * that end in "…" such as "{0,2,4,…}") and the names of finite fleets ("1",
 * "p"). Pure helpers to read them and to test membership in a set kind.
 */

export const isInteger = (id: string) => /^-?\d+$/.test(id);

/** The integer an id names ("-0" reads as 0). */
export const integerOf = (id: string) => toNumber(id) || 0;

/** An integer as an id (no "-0"). */
export const idOf = (integer: number) => String(integer === 0 ? 0 : integer);

export const isPair = (id: string) => /^\d+,\d+$/.test(id);

export function pairOf(id: string): [number, number] {
  const [first, second] = map(split(id, ","), toNumber);
  return [first, second];
}

export const isSub = (id: string) => id.startsWith("{") && id.endsWith("}");

const isWrittenMember = (x: string) => x !== "…";

/** The members written in a set id, and whether it goes on without end. */
export function subOf(id: string) {
  const inner = compact(map(split(id.slice(1, -1), ","), trim));
  const isEndless = includes(inner, "…");
  return { members: map(inner.filter(isWrittenMember), toNumber), isEndless };
}

export const subId = (members: number[]) => `{${members.join(",")}}`;

/** Is `id` an element of the set kind? (Rule results are checked against the berths' kind.) */
export function member(kind: SetKind, id: string) {
  const whenNat = () => isInteger(id) && integerOf(id) >= 0;
  const whenPositive = () => isInteger(id) && integerOf(id) >= 1;
  const whenInteger = () => isInteger(id);
  const whenEven = () => isInteger(id) && integerOf(id) >= 0 && integerOf(id) % 2 === 0;
  const whenPair = () => isPair(id);
  const whenSub = () => isSub(id);
  return match(kind)
    .with("nat", whenNat)
    .with("pos", whenPositive)
    .with("int", whenInteger)
    .with("even", whenEven)
    .with("pair", whenPair)
    .with("sub", whenSub)
    .with("names", constant(false))
    .exhaustive();
}

/** How an id is written in the world: ⟨n, m⟩ for pairs, a true minus sign, ∅ for the empty set. */
export function shown(id: string, pairText: string, emptySet: string) {
  if (isPair(id)) {
    const [first, second] = pairOf(id);
    return pairText.replace("{n}", String(first)).replace("{m}", String(second));
  }
  if (isInteger(id) && integerOf(id) < 0) return `−${-integerOf(id)}`;
  if (id === "{}") return emptySet;
  return id;
}
