import { filter, flatMap, indexOf, isEqual, map, reject, size, some, sortBy, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { EquivalenceLink, EquivalencePropertyId } from "@/data/schema/equivalence-lab";

export interface CreateShortcutInput {
  x: string;
  z: string;
}

/** One ordered pair ⟨x, y⟩ of the relation. */
export type Arrow = [string, string];

export const toArrows = (links: EquivalenceLink[]): Arrow[] => {
  const createToArrow = (link: EquivalenceLink): Arrow => [link[0], link[1]];
  return map(links, createToArrow);
};

export const hasArrow = (relation: Arrow[], x: string, y: string) => {
  const isSameArrow = ([first, second]: Arrow) => first === x && second === y;
  return some(relation, isSameArrow);
};

/** Removes duplicates and lists the pairs in house order (row by row). */
export const tidy = (domain: string[], relation: Arrow[]): Arrow[] => {
  const measureArrowOrder = ([first, second]: Arrow) =>
    indexOf(domain, first) * domain.length + indexOf(domain, second);
  return sortBy(uniqWith(relation, isEqual), measureArrowOrder);
};

export function toggleArrow(domain: string[], relation: Arrow[], x: string, y: string): Arrow[] {
  const isSameArrow = ([first, second]: Arrow) => first === x && second === y;
  return hasArrow(relation, x, y) ? reject(relation, isSameArrow) : tidy(domain, [...relation, [x, y]]);
}

const createLoop = (x: string): Arrow => [x, x];

/** Adds every loop ⟨x, x⟩. */
export const reflexiveClosure = (domain: string[], relation: Arrow[]) =>
  tidy(domain, [...relation, ...map(domain, createLoop)]);

const reverseArrow = ([x, y]: Arrow): Arrow => [y, x];

/** Adds the return pair ⟨y, x⟩ of every ⟨x, y⟩. */
export const symmetricClosure = (domain: string[], relation: Arrow[]) =>
  tidy(domain, [...relation, ...map(relation, reverseArrow)]);

/** All x → y → z walks along two pairs of the relation. */
export const chains = (relation: Arrow[]) => {
  const createChain = ([x, y]: Arrow) => {
    const startsAtMiddle = ([start]: Arrow) => start === y;
    const completeChain = ([, z]: Arrow) => ({ x, y, z });
    return map(filter(relation, startsAtMiddle), completeChain);
  };
  return flatMap(relation, createChain);
};

const createShortcut = ({ x, z }: CreateShortcutInput): Arrow => [x, z];

/** Keeps adding shortcuts ⟨x, z⟩ for chains x → y → z until nothing new appears. */
export function transitiveClosure(domain: string[], relation: Arrow[]): Arrow[] {
  const base = tidy(domain, relation);
  const next = tidy(domain, [...base, ...map(chains(base), createShortcut)]);
  return size(next) === size(base) ? next : transitiveClosure(domain, next);
}

/** The smallest equivalence relation containing `rel`. */
export const equivalenceClosure = (domain: string[], relation: Arrow[]) =>
  transitiveClosure(domain, symmetricClosure(domain, reflexiveClosure(domain, relation)));

export const closeBy = (id: EquivalencePropertyId, domain: string[], relation: Arrow[]) => {
  const whenClosingReflexive = () => reflexiveClosure(domain, relation);
  const whenClosingSymmetric = () => symmetricClosure(domain, relation);
  const whenClosingTransitive = () => transitiveClosure(domain, relation);
  return match(id)
    .with("reflexive", whenClosingReflexive)
    .with("symmetric", whenClosingSymmetric)
    .with("transitive", whenClosingTransitive)
    .exhaustive();
};
