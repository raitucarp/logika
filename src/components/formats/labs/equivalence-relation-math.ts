import {
  every,
  filter,
  find,
  findIndex,
  flatMap,
  includes,
  indexOf,
  intersection,
  isEmpty,
  isEqual,
  map,
  some,
  uniqWith,
} from "lodash-es";
import { match } from "ts-pattern";
import type { EquivalencePropertyId } from "@/data/schema/equivalence-lab";
import { Arrow, chains, CreateShortcutInput, hasArrow } from "./equivalence-arrows";

export const PROPERTY_ORDER: EquivalencePropertyId[] = ["reflexive", "symmetric", "transitive"];

/** Smallest counter-example to one of the three requirements. */
export type EquivalenceWitness =
  | { kind: "missingLoop"; x: string }
  | { kind: "oneWay"; x: string; y: string }
  | { kind: "chain"; x: string; y: string; z: string };

export interface EquivalenceVerdict {
  readonly id: EquivalencePropertyId;
  readonly witness: EquivalenceWitness | null;
}

export function findWitness(id: EquivalencePropertyId, domain: string[], relation: Arrow[]): EquivalenceWitness | null {
  const whenCheckingReflexive = () => {
    const lacksLoop = (member: string) => !hasArrow(relation, member, member);
    const x = find(domain, lacksLoop);
    return x === undefined ? null : { kind: "missingLoop" as const, x };
  };
  const whenCheckingSymmetric = () => {
    const lacksReturnArrow = ([x, y]: Arrow) => !hasArrow(relation, y, x);
    const pair = find(relation, lacksReturnArrow);
    return pair ? { kind: "oneWay" as const, x: pair[0], y: pair[1] } : null;
  };
  const whenCheckingTransitive = () => {
    const lacksShortcut = ({ x, z }: CreateShortcutInput) => !hasArrow(relation, x, z);
    const broken = find(chains(relation), lacksShortcut);
    return broken ? { kind: "chain" as const, ...broken } : null;
  };
  return match(id)
    .with("reflexive", whenCheckingReflexive)
    .with("symmetric", whenCheckingSymmetric)
    .with("transitive", whenCheckingTransitive)
    .exhaustive();
}

export const verdicts = (domain: string[], relation: Arrow[]): EquivalenceVerdict[] => {
  const createVerdict = (id: EquivalencePropertyId) => ({ id, witness: findWitness(id, domain, relation) });
  return map(PROPERTY_ORDER, createVerdict);
};

export const isEquivalence = (domain: string[], relation: Arrow[]) => {
  const isMissingFindWitness = (id: EquivalencePropertyId) => findWitness(id, domain, relation) === null;
  return every(PROPERTY_ORDER, isMissingFindWitness);
};

/** [x]_R = { y ∈ A | Rxy }. */
export const classOf = (domain: string[], relation: Arrow[], x: string) => {
  const hasArrowRelation = (y: string) => hasArrow(relation, x, y);
  return filter(domain, hasArrowRelation);
};

/** A/R = { [x]_R | x ∈ A }: each distinct set listed once, in order of first appearance. */
export const quotient = (domain: string[], relation: Arrow[]) => {
  const readClass = (x: string) => classOf(domain, relation, x);
  return uniqWith(map(domain, readClass), isEqual);
};

/** Index of the class a house sits in (−1 when it sits in none of them). */
export const classIndexOf = (classes: string[][], x: string) => {
  const isInClassMembers = (classMembers: string[]) => includes(classMembers, x);
  return findIndex(classes, isInClassMembers);
};

export interface PartitionReport {
  readonly isCovering: boolean;
  readonly isDisjoint: boolean;
  readonly isNonEmpty: boolean;
  /** Two houses whose sets overlap without being equal. */
  readonly overlap: Arrow | null;
}

const isNotEmptyCandidate = (set: string[]) => !isEmpty(set);

/** Do the sets [x]_R cut A into tidy pieces (cover everything, never overlap, never empty)? */
export function partitionReport(domain: string[], relation: Arrow[]): PartitionReport {
  const readClass = (x: string) => classOf(domain, relation, x);
  const sets = map(domain, readClass);
  const pairWithLaterMembers = (x: string, index: number) => {
    const pairWithMember = (y: string): Arrow => [x, y];
    return map(domain.slice(index + 1), pairWithMember);
  };
  const overlapsPartially = ([x, y]: Arrow) => {
    const [screenX, screenY] = [sets[indexOf(domain, x)], sets[indexOf(domain, y)]];
    return !isEmpty(intersection(screenX, screenY)) && !isEqual(screenX, screenY);
  };
  const clash = find(flatMap(domain, pairWithLaterMembers), overlapsPartially);
  const isCoveredBySet = (x: string) => {
    const isInSet = (set: string[]) => includes(set, x);
    return some(sets, isInSet);
  };
  return {
    isCovering: every(domain, isCoveredBySet),
    isDisjoint: clash === undefined,
    isNonEmpty: every(sets, isNotEmptyCandidate),
    overlap: clash ?? null,
  };
}
