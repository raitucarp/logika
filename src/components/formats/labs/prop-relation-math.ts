import { filter, find, flatMap, indexOf, map, reject, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, RelationPropertyId } from "@/data/schema/properties-lab";

interface LacksShortcutInput {
  x: string;
  z: string;
}

/** Badge order of the quest: the five of the definitions, then the two "negative" ones. */
export const PROPERTY_ORDER: RelationPropertyId[] = [
  "reflexive",
  "symmetric",
  "transitive",
  "antisymmetric",
  "connected",
  "irreflexive",
  "asymmetric",
];

/** Why a badge fails: the smallest counter-example in the relation. */
export type Witness =
  | { kind: "missingLoop" | "loop"; x: string }
  | { kind: "oneWay" | "twoWay" | "gap"; x: string; y: string }
  | { kind: "chain"; x: string; y: string; z: string };

export interface BadgeVerdict {
  readonly id: RelationPropertyId;
  readonly witness: Witness | null;
}

export const hasArrow = (relation: PropertiesArrow[], x: string, y: string) => {
  const isSameArrow = ([first, second]: PropertiesArrow) => first === x && second === y;
  return some(relation, isSameArrow);
};

/** Adds ⟨x, y⟩ if absent, removes it if present; keeps the list in stall order. */
export function toggleArrow(domain: string[], relation: PropertiesArrow[], x: string, y: string): PropertiesArrow[] {
  const isSameArrow = ([first, second]: PropertiesArrow) => first === x && second === y;
  const next: PropertiesArrow[] = hasArrow(relation, x, y) ? reject(relation, isSameArrow) : [...relation, [x, y]];
  const measureArrowOrder = ([first, second]: PropertiesArrow) =>
    indexOf(domain, first) * domain.length + indexOf(domain, second);
  return sortBy(next, measureArrowOrder);
}

/** Every ⟨x, y⟩ with x ≠ y, each unordered pair once (x listed before y). */
export const distinctPairs = (domain: string[]): [string, string][] => {
  const createDistinctPair = (x: string, index: number) => {
    const pairWithLaterStall = (y: string): [string, string] => [x, y];
    return map(domain.slice(index + 1), pairWithLaterStall);
  };
  return flatMap(domain, createDistinctPair);
};

/** All x → y → z walks along two arrows of the relation. */
const chains = (relation: PropertiesArrow[]) => {
  const createChain = ([x, y]: PropertiesArrow) => {
    const startsAtMiddle = ([start]: PropertiesArrow) => start === y;
    const completeChain = ([, z]: PropertiesArrow) => ({ x, y, z });
    return map(filter(relation, startsAtMiddle), completeChain);
  };
  return flatMap(relation, createChain);
};

type LoopWitnessKind = "missingLoop" | "loop";

const loopWitness = (kind: LoopWitnessKind, x: string | undefined): Witness | null =>
  x === undefined ? null : { kind, x };

type PairWitnessKind = "oneWay" | "twoWay" | "gap";

const pairWitness = (kind: PairWitnessKind, pair: readonly string[] | undefined): Witness | null =>
  pair === undefined ? null : { kind, x: pair[0], y: pair[1] };

/** Returns a counter-example to the property, or `null` when the relation has it. */
export function findWitness(id: RelationPropertyId, domain: string[], relation: PropertiesArrow[]): Witness | null {
  const whenReflexive = () => {
    const lacksLoop = (x: string) => !hasArrow(relation, x, x);
    return loopWitness("missingLoop", find(domain, lacksLoop));
  };
  const whenIrreflexive = () => {
    const hasLoop = (x: string) => hasArrow(relation, x, x);
    return loopWitness("loop", find(domain, hasLoop));
  };
  const whenSymmetric = () => {
    const lacksReturnArrow = ([x, y]: PropertiesArrow) => !hasArrow(relation, y, x);
    return pairWitness("oneWay", find(relation, lacksReturnArrow));
  };
  const whenAsymmetric = () => {
    const hasLoop = (x: string) => hasArrow(relation, x, x);
    const hasReturnArrow = ([x, y]: PropertiesArrow) => hasArrow(relation, y, x);
    return loopWitness("loop", find(domain, hasLoop)) ?? pairWitness("twoWay", find(relation, hasReturnArrow));
  };
  const whenAntisymmetric = () => {
    const isNotYAndArrowRelation = ([x, y]: PropertiesArrow) => x !== y && hasArrow(relation, y, x);
    return pairWitness("twoWay", find(relation, isNotYAndArrowRelation));
  };
  const whenConnected = () => {
    const isUnconnectedPair = ([x, y]: [string, string]) => !hasArrow(relation, x, y) && !hasArrow(relation, y, x);
    return pairWitness("gap", find(distinctPairs(domain), isUnconnectedPair));
  };
  const whenTransitive = () => {
    const lacksShortcut = ({ x, z }: LacksShortcutInput) => !hasArrow(relation, x, z);
    const broken = find(chains(relation), lacksShortcut);
    return broken ? { kind: "chain" as const, ...broken } : null;
  };
  return match(id)
    .with("reflexive", whenReflexive)
    .with("irreflexive", whenIrreflexive)
    .with("symmetric", whenSymmetric)
    .with("asymmetric", whenAsymmetric)
    .with("antisymmetric", whenAntisymmetric)
    .with("connected", whenConnected)
    .with("transitive", whenTransitive)
    .exhaustive();
}

export const holds = (id: RelationPropertyId, domain: string[], relation: PropertiesArrow[]) =>
  findWitness(id, domain, relation) === null;

/** One verdict per badge, in quest order. */
export const badgeReport = (domain: string[], relation: PropertiesArrow[]): BadgeVerdict[] => {
  const reportBadge = (id: RelationPropertyId) => ({ id, witness: findWitness(id, domain, relation) });
  return map(PROPERTY_ORDER, reportBadge);
};
