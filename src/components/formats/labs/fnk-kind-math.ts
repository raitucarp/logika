import { filter, find, fromPairs, includes, indexOf, map, reduce, replace, toPairs, uniq } from "lodash-es";
import type { FnkArrow } from "@/data/schema/function-kinds-lab";

/** A function from dancers to mats: every dancer id maps to exactly one mat id. */
export type Assignment = Record<string, string>;

/** A mat that holds more than one dancer: the witness that f is not injective. */
export interface SharedMat {
  readonly mat: string;
  readonly dancers: string[];
}

export interface KindVerdict {
  readonly isSurjective: boolean;
  readonly isInjective: boolean;
  readonly isBijective: boolean;
  /** Mats of the codomain no dancer kneels on (witnesses against surjectivity). */
  readonly emptyMats: string[];
  readonly shared: SharedMat[];
}

/** Arrows from JSON as an assignment; arrows from dancers outside the domain are dropped. */
export const fromArrows = (dancers: string[], arrows: FnkArrow[]): Assignment =>
  fromPairs(map(filter(arrows, ({ from }) => includes(dancers, from)), ({ from, to }) => [from, to]));

/** The assignment as arrows, in the order of the dancers. */
export const toArrows = (dancers: string[], f: Assignment): FnkArrow[] =>
  map(filter(dancers, (d) => f[d] !== undefined), (d) => ({ from: d, to: f[d] }));

/** Dancers kneeling on one mat (the preimage of that mat), in row order. */
export const dancersOn = (dancers: string[], f: Assignment, mat: string) => filter(dancers, (d) => f[d] === mat);

/** ran f: the mats someone kneels on, in the order of the mats. */
export const rangeOf = (dancers: string[], mats: string[], f: Assignment) =>
  filter(mats, (m) => dancersOn(dancers, f, m).length > 0);

/** Surjective: every mat holds someone. Injective: no mat holds two. Bijective: both. */
export function classify(dancers: string[], mats: string[], f: Assignment): KindVerdict {
  const emptyMats = filter(mats, (m) => dancersOn(dancers, f, m).length === 0);
  const shared = filter(
    map(mats, (m) => ({ mat: m, dancers: dancersOn(dancers, f, m) })),
    ({ dancers }) => dancers.length > 1
  );
  const isSurjective = emptyMats.length === 0;
  const isInjective = shared.length === 0;
  return { isSurjective, isInjective, isBijective: isSurjective && isInjective, emptyMats, shared };
}

/** Dancer i kneels on mat i mod |B|: the fairest row there is (no mat gets a second dancer while one is empty). */
export const roundRobin = (dancers: string[], mats: string[]): Assignment =>
  fromPairs(map(dancers, (d, i) => [d, mats[i % mats.length]]));

/** Moves one dancer on to the next mat of the row (wrapping round). */
export function nextMat(mats: string[], f: Assignment, dancer: string): Assignment {
  const at = indexOf(mats, f[dancer]);
  return { ...f, [dancer]: mats[(at + 1) % mats.length] };
}

/** Puts a dancer on a given mat. */
export const setMat = (f: Assignment, dancer: string, mat: string): Assignment => ({ ...f, [dancer]: mat });

/**
 * Keeps an assignment a function after the sets change: dancers that left are dropped,
 * new dancers and dancers whose mat was rolled away kneel on the first mat.
 */
export function refit(dancers: string[], mats: string[], f: Assignment): Assignment {
  return fromPairs(map(dancers, (d) => [d, includes(mats, f[d]) ? f[d] : mats[0]]));
}

/** Fills `{{slot}}` placeholders of a template. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), (acc, [k, v]) => replace(acc, new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v)), template);

/** KaTeX of a finite set of symbols, e.g. `\{1, 2\}`; empty set as `\emptyset`. */
export const setTex = (ids: string[]) => (ids.length === 0 ? "\\emptyset" : `\\{${uniq(ids).join(", ")}\\}`);

/** Name of a member, falling back to its symbol. */
export const nameOf = (members: { id: string; name: string }[], id: string) => find(members, { id })?.name ?? id;
