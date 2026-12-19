import { every, filter, find, findIndex, flatMap, includes, indexOf, intersection, isEmpty, isEqual, map, reject, size, some, sortBy, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { EquivalenceLink, EquivalencePropertyId } from "@/data/schema/equivalence-lab";

/** One ordered pair ⟨x, y⟩ of the relation. */
export type Arrow = [string, string];

export const PROPERTY_ORDER: EquivalencePropertyId[] = ["reflexive", "symmetric", "transitive"];

/** Smallest counter-example to one of the three requirements. */
export type EqvWitness =
  | { kind: "missingLoop"; x: string }
  | { kind: "oneWay"; x: string; y: string }
  | { kind: "chain"; x: string; y: string; z: string };

export interface EqvVerdict {
  readonly id: EquivalencePropertyId;
  readonly witness: EqvWitness | null;
}

export const toArrows = (links: EquivalenceLink[]): Arrow[] => map(links, (l): Arrow => [l[0], l[1]]);

export const hasArrow = (rel: Arrow[], x: string, y: string) => some(rel, ([a, b]) => a === x && b === y);

/** Removes duplicates and lists the pairs in house order (row by row). */
export const tidy = (domain: string[], rel: Arrow[]): Arrow[] =>
  sortBy(uniqWith(rel, isEqual), ([a, b]) => indexOf(domain, a) * domain.length + indexOf(domain, b));

export function toggleArrow(domain: string[], rel: Arrow[], x: string, y: string): Arrow[] {
  return hasArrow(rel, x, y) ? reject(rel, ([a, b]) => a === x && b === y) : tidy(domain, [...rel, [x, y]]);
}

/** Adds every loop ⟨x, x⟩. */
export const reflexiveClosure = (domain: string[], rel: Arrow[]) =>
  tidy(domain, [...rel, ...map(domain, (x): Arrow => [x, x])]);

/** Adds the return pair ⟨y, x⟩ of every ⟨x, y⟩. */
export const symmetricClosure = (domain: string[], rel: Arrow[]) =>
  tidy(domain, [...rel, ...map(rel, ([x, y]): Arrow => [y, x])]);

/** All x → y → z walks along two pairs of the relation. */
const chains = (rel: Arrow[]) =>
  flatMap(rel, ([x, y]) => map(filter(rel, ([b]) => b === y), ([, z]) => ({ x, y, z })));

/** Keeps adding shortcuts ⟨x, z⟩ for chains x → y → z until nothing new appears. */
export function transitiveClosure(domain: string[], rel: Arrow[]): Arrow[] {
  const base = tidy(domain, rel);
  const next = tidy(domain, [...base, ...map(chains(base), ({ x, z }): Arrow => [x, z])]);
  return size(next) === size(base) ? next : transitiveClosure(domain, next);
}

/** The smallest equivalence relation containing `rel`. */
export const equivalenceClosure = (domain: string[], rel: Arrow[]) =>
  transitiveClosure(domain, symmetricClosure(domain, reflexiveClosure(domain, rel)));

export const closeBy = (id: EquivalencePropertyId, domain: string[], rel: Arrow[]) =>
  match(id)
    .with("reflexive", () => reflexiveClosure(domain, rel))
    .with("symmetric", () => symmetricClosure(domain, rel))
    .with("transitive", () => transitiveClosure(domain, rel))
    .exhaustive();

export function findWitness(id: EquivalencePropertyId, domain: string[], rel: Arrow[]): EqvWitness | null {
  return match(id)
    .with("reflexive", () => {
      const x = find(domain, (d) => !hasArrow(rel, d, d));
      return x === undefined ? null : { kind: "missingLoop" as const, x };
    })
    .with("symmetric", () => {
      const pair = find(rel, ([x, y]) => !hasArrow(rel, y, x));
      return pair ? { kind: "oneWay" as const, x: pair[0], y: pair[1] } : null;
    })
    .with("transitive", () => {
      const broken = find(chains(rel), ({ x, z }) => !hasArrow(rel, x, z));
      return broken ? { kind: "chain" as const, ...broken } : null;
    })
    .exhaustive();
}

export const verdicts = (domain: string[], rel: Arrow[]): EqvVerdict[] =>
  map(PROPERTY_ORDER, (id) => ({ id, witness: findWitness(id, domain, rel) }));

export const isEquivalence = (domain: string[], rel: Arrow[]) =>
  every(PROPERTY_ORDER, (id) => findWitness(id, domain, rel) === null);

/** [x]_R = { y ∈ A | Rxy }. */
export const classOf = (domain: string[], rel: Arrow[], x: string) => filter(domain, (y) => hasArrow(rel, x, y));

/** A/R = { [x]_R | x ∈ A }: each distinct set listed once, in order of first appearance. */
export const quotient = (domain: string[], rel: Arrow[]) =>
  uniqWith(map(domain, (x) => classOf(domain, rel, x)), isEqual);

/** Index of the class a house sits in (−1 when it sits in none of them). */
export const classIndexOf = (classes: string[][], x: string) => findIndex(classes, (c) => includes(c, x));

export interface PartitionReport {
  readonly isCovering: boolean;
  readonly isDisjoint: boolean;
  readonly isNonEmpty: boolean;
  /** Two houses whose sets overlap without being equal. */
  readonly overlap: Arrow | null;
}

/** Do the sets [x]_R cut A into tidy pieces (cover everything, never overlap, never empty)? */
export function partitionReport(domain: string[], rel: Arrow[]): PartitionReport {
  const sets = map(domain, (x) => classOf(domain, rel, x));
  const clash = find(
    flatMap(domain, (x, i) => map(domain.slice(i + 1), (y): Arrow => [x, y])),
    ([x, y]) => {
      const [sx, sy] = [sets[indexOf(domain, x)], sets[indexOf(domain, y)]];
      return !isEmpty(intersection(sx, sy)) && !isEqual(sx, sy);
    }
  );
  return {
    isCovering: every(domain, (x) => some(sets, (s) => includes(s, x))),
    isDisjoint: clash === undefined,
    isNonEmpty: every(sets, (s) => !isEmpty(s)),
    overlap: clash ?? null,
  };
}
