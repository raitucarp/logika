import { every, filter, find, fromPairs, includes, isEmpty, map, reduce, replace, size, toPairs } from "lodash-es";
import type { InvArrow, InvMember, InvTable } from "@/data/schema/inverses-lab";

/** A (possibly partial) table: key ↦ value. f maps signs to spellings, g maps spellings back to signs. */
export type Table = Record<string, string>;

/** A table f from `signs` to `spellings`. */
export interface InvMap {
  signs: string[];
  spellings: string[];
  f: Table;
}

/** Arrows as a table, keeping only arrows whose tail lies in `from`. */
export const toTable = (from: string[], arrows: InvArrow[] = []): Table =>
  fromPairs(map(filter(arrows, (a) => includes(from, a.from)), (a) => [a.from, a.to]));

/** The forward map of a JSON table. */
export const mapOf = (t: InvTable): InvMap => ({ signs: t.signs, spellings: t.spellings, f: toTable(t.signs, t.forth) });

/** Signs sent to spelling y (the preimage of y), in order. */
export const preimage = (m: InvMap, y: string) => filter(m.signs, (x) => m.f[x] === y);

/** Spellings no sign is sent to (witnesses against surjectivity). */
export const unreached = (m: InvMap) => filter(m.spellings, (y) => isEmpty(preimage(m, y)));

/** Spellings reached by two or more signs (witnesses against injectivity). */
export const crowded = (m: InvMap) => filter(m.spellings, (y) => size(preimage(m, y)) > 1);

export const isInjective = (m: InvMap) => isEmpty(crowded(m));
export const isSurjective = (m: InvMap) => isEmpty(unreached(m));

/** One trip A → B → A: sign x, its spelling f(x), and what g makes of it. */
export interface LeftTrip {
  x: string;
  y: string | undefined;
  back: string | undefined;
  ok: boolean;
}

/** One trip B → A → B: spelling y, its sign g(y), and what f makes of it. */
export interface RightTrip {
  y: string;
  x: string | undefined;
  back: string | undefined;
  ok: boolean;
}

/** g(f(x)) for every sign: g is a left inverse when every trip comes home. */
export const leftTrips = (m: InvMap, g: Table): LeftTrip[] =>
  map(m.signs, (x) => {
    const y = m.f[x];
    const back = y === undefined ? undefined : g[y];
    return { x, y, back, ok: back === x };
  });

/** f(g(y)) for every spelling: g is a right inverse when every trip comes home. */
export const rightTrips = (m: InvMap, g: Table): RightTrip[] =>
  map(m.spellings, (y) => {
    const x = g[y];
    const back = x === undefined ? undefined : m.f[x];
    return { y, x, back, ok: back === y };
  });

/** Spellings g gives no sign yet: while there is one, g is not a function B → A. */
export const missingBack = (m: InvMap, g: Table) => filter(m.spellings, (y) => !includes(m.signs, g[y]));

/** Everything the bench reports about a pair (f, g). */
export interface PairReport {
  complete: boolean;
  missing: string[];
  left: LeftTrip[];
  right: RightTrip[];
  isLeft: boolean;
  isRight: boolean;
  isInverse: boolean;
}

export function judgePair(m: InvMap, g: Table): PairReport {
  const missing = missingBack(m, g);
  const left = leftTrips(m, g);
  const right = rightTrips(m, g);
  const complete = isEmpty(missing);
  const isLeft = complete && every(left, "ok");
  const isRight = complete && every(right, "ok");
  return { complete, missing, left, right, isLeft, isRight, isInverse: isLeft && isRight };
}

/**
 * The left inverse of the proof: a reached spelling goes back to its only sign,
 * an unreached one to the default sign `a`. (A left inverse only when f is injective.)
 */
export const leftFromProof = (m: InvMap, a: string): Table =>
  fromPairs(map(m.spellings, (y) => [y, preimage(m, y)[0] ?? a]));

/** The right inverse of the proof: each spelling picks one of its signs (`pick[y]`-th, wrapping). */
export const rightFromChoice = (m: InvMap, pick: Record<string, number> = {}): Table =>
  fromPairs(
    filter(
      map(m.spellings, (y) => {
        const pre = preimage(m, y);
        return [y, pre[(pick[y] ?? 0) % Math.max(1, pre.length)]] as [string, string | undefined];
      }),
      ([, x]) => x !== undefined
    ) as [string, string][]
  );

/** The k-th way to pick one sign for every spelling (mixed radix over the preimage sizes). */
export const choiceAt = (m: InvMap, k: number): Record<string, number> =>
  reduce(
    m.spellings,
    (acc, y) => {
      const n = Math.max(1, preimage(m, y).length);
      return { picks: { ...acc.picks, [y]: Math.floor(k / acc.radix) % n }, radix: acc.radix * n };
    },
    { picks: {} as Record<string, number>, radix: 1 }
  ).picks;

/** How many left inverses f has: |A|^(unreached) when f is injective and A ≠ ∅, else none. */
export const countLeft = (m: InvMap) =>
  isInjective(m) && !isEmpty(m.signs) ? m.signs.length ** unreached(m).length : 0;

/** How many right inverses f has: the product of the preimage sizes (0 once a spelling is unreached). */
export const countRight = (m: InvMap) => reduce(m.spellings, (n, y) => n * preimage(m, y).length, 1);

/** Fills `{{slot}}` placeholders of a template. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), (acc, [k, v]) => replace(acc, new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v)), template);

/** Name of a member, falling back to its key. */
export const nameOf = (members: InvMember[], id: string | undefined) =>
  id === undefined ? "?" : (find(members, { id })?.name ?? id);

/** KaTeX of a member: its own `tex`, else the key set upright. */
export const texOf = (members: InvMember[], id: string | undefined) =>
  id === undefined ? "?" : (find(members, { id })?.tex ?? `\\text{${id}}`);

/** KaTeX of a finite set of members. */
export const setTexOf = (members: InvMember[], ids: string[]) =>
  isEmpty(ids) ? "\\emptyset" : `\\{${map(ids, (id) => texOf(members, id)).join(", ")}\\}`;
