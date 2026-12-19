import { compact, includes, map, split, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import type { SetKind } from "./types";

/**
 * The elements of the fleets as plain strings: integers ("-3", "0", "7"),
 * pairs ("2,1" for ⟨2, 1⟩), sets of numbers ("{}", "{0,1}", and endless ones
 * that end in "…" such as "{0,2,4,…}") and the names of finite fleets ("1",
 * "p"). Pure helpers to read them and to test membership in a set kind.
 */

export const isInt = (id: string) => /^-?\d+$/.test(id);

/** The integer an id names ("-0" reads as 0). */
export const intOf = (id: string) => toNumber(id) || 0;

/** An integer as an id (no "-0"). */
export const idOf = (n: number) => String(n === 0 ? 0 : n);

export const isPair = (id: string) => /^\d+,\d+$/.test(id);

export function pairOf(id: string): [number, number] {
  const [n, m] = map(split(id, ","), toNumber);
  return [n, m];
}

export const isSub = (id: string) => id.startsWith("{") && id.endsWith("}");

/** The members written in a set id, and whether it goes on without end. */
export function subOf(id: string) {
  const inner = compact(map(split(id.slice(1, -1), ","), trim));
  const isEndless = includes(inner, "…");
  return { members: map(inner.filter((x) => x !== "…"), toNumber), isEndless };
}

export const subId = (members: number[]) => `{${members.join(",")}}`;

/** Is `id` an element of the set kind? (Rule results are checked against the berths' kind.) */
export function member(kind: SetKind, id: string) {
  return match(kind)
    .with("nat", () => isInt(id) && intOf(id) >= 0)
    .with("pos", () => isInt(id) && intOf(id) >= 1)
    .with("int", () => isInt(id))
    .with("even", () => isInt(id) && intOf(id) >= 0 && intOf(id) % 2 === 0)
    .with("pair", () => isPair(id))
    .with("sub", () => isSub(id))
    .with("names", () => false)
    .exhaustive();
}

/** How an id is written in the world: ⟨n, m⟩ for pairs, a true minus sign, ∅ for the empty set. */
export function shown(id: string, pairText: string, emptySet: string) {
  if (isPair(id)) {
    const [n, m] = pairOf(id);
    return pairText.replace("{n}", String(n)).replace("{m}", String(m));
  }
  if (isInt(id) && intOf(id) < 0) return `−${-intOf(id)}`;
  if (id === "{}") return emptySet;
  return id;
}
