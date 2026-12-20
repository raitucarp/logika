import { every, filter, find, map, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { PROPS, type ContractSpecification, type Edge, type Prop } from "./types";
import type { LacksShortcutInput, TestFunction } from "./rules-types";
import {
  createLoopEdge,
  createShortcutEdge,
  otherwiseOneStar,
  pairsOf,
  triplesOf,
  whenCleanAndThrifty,
  whenFew,
} from "./rules-helpers";
import { edgeKey, hasEdge } from "./edges";

/** A counter-example: the stalls that break a badge (z only for transitivity). */
export interface Witness {
  readonly x: string;
  readonly y: string;
  readonly z?: string;
}

export interface BadgeResult {
  readonly prop: Prop;
  /** The contract wants the badge (true) or forbids it (false). */
  readonly isWanted: boolean;
  readonly isOk: boolean;
  readonly witness: Witness | null;
}

export interface Verdict {
  readonly results: BadgeResult[];
  /** Player ribbons on the water (gold guild ribbons excluded). */
  readonly laid: number;
  readonly isThrifty: boolean;
  readonly isOk: boolean;
}

/** Why R lacks the badge, or null when R has it. */
export function witness(prop: Prop, ids: string[], edges: Edge[]): Witness | null {
  const isRelated = (x: string, y: string) => hasEdge(edges, [x, y]);
  const pair = (test: TestFunction) => {
    const isWitnessPair = ([x, y]: Edge) => test(x, y);
    const hit = find(pairsOf(ids), isWitnessPair);
    return hit ? { x: hit[0], y: hit[1] } : null;
  };
  const whenReflexive = () => {
    const lacksLoop = (x: string, y: string) => x === y && !isRelated(x, x);
    return pair(lacksLoop);
  };
  const whenIrreflexive = () => {
    const hasLoop = (x: string, y: string) => x === y && isRelated(x, x);
    return pair(hasLoop);
  };
  const whenSymmetric = () => {
    const lacksReverse = (x: string, y: string) => isRelated(x, y) && !isRelated(y, x);
    return pair(lacksReverse);
  };
  const whenAntisymmetric = () => {
    const isMutualPair = (x: string, y: string) => x !== y && isRelated(x, y) && isRelated(y, x);
    return pair(isMutualPair);
  };
  const whenAsymmetric = () => {
    const hasReverse = (x: string, y: string) => isRelated(x, y) && isRelated(y, x);
    return pair(hasReverse);
  };
  const whenTransitive = () => {
    const lacksShortcut = ({ x, y, z }: LacksShortcutInput) => isRelated(x, y) && isRelated(y, z) && !isRelated(x, z);
    return find(triplesOf(ids), lacksShortcut) ?? null;
  };
  const whenConnected = () => {
    const isUnrelatedPair = (x: string, y: string) => x !== y && !isRelated(x, y) && !isRelated(y, x);
    return pair(isUnrelatedPair);
  };
  return match(prop)
    .with("reflexive", whenReflexive)
    .with("irreflexive", whenIrreflexive)
    .with("symmetric", whenSymmetric)
    .with("antisymmetric", whenAntisymmetric)
    .with("asymmetric", whenAsymmetric)
    .with("transitive", whenTransitive)
    .with("connected", whenConnected)
    .exhaustive();
}

export const holds = (prop: Prop, ids: string[], edges: Edge[]) => witness(prop, ids, edges) === null;

/** The badges a contract names, in board order. */
export const demanded = ({ badges }: ContractSpecification) => {
  const isDemandedBadge = (prop: Prop) => badges[prop] !== undefined;
  return filter(PROPS, isDemandedBadge);
};

/** Every ribbon on the water: gold guild ribbons plus the player's. */
export const allEdges = ({ fixed }: ContractSpecification, laid: Edge[]) => [...(fixed ?? []), ...laid];

export function inspect(ids: string[], contract: ContractSpecification, laid: Edge[]): Verdict {
  const { badges, exact, targetRibbons } = contract;
  const edges = allEdges(contract, laid);
  const createResult = (prop: Prop): BadgeResult => {
    const currentWitness = witness(prop, ids, edges);
    const isWanted = !!badges[prop];
    return { prop, isWanted, isOk: (currentWitness === null) === isWanted, witness: currentWitness };
  };
  const results = map(demanded(contract), createResult);
  const isThrifty = !exact || laid.length <= targetRibbons;
  return { results, laid: laid.length, isThrifty, isOk: every(results, "isOk") && isThrifty };
}

/**
 * Ribbons the demanded badges oblige right now: missing loops (reflexive),
 * missing reverses (symmetric) and missing shortcuts x→z of chains x→y→z
 * (transitive). Laying one may oblige the next.
 */
export function obligations(ids: string[], contract: ContractSpecification, laid: Edge[]): Edge[] {
  const { badges } = contract;
  const edges = allEdges(contract, laid);
  const isRelated = (x: string, y: string) => hasEdge(edges, [x, y]);
  const isMissingLoop = (x: string) => !isRelated(x, x);
  const loops = badges.reflexive ? map(filter(ids, isMissingLoop), createLoopEdge) : [];
  const isMissingReverse = ([x, y]: Edge) => !isRelated(y, x);
  const reverseEdge = ([x, y]: Edge): Edge => [y, x];
  const reverses = badges.symmetric ? map(filter(edges, isMissingReverse), reverseEdge) : [];
  const lacksShortcut = ({ x, y, z }: LacksShortcutInput) => isRelated(x, y) && isRelated(y, z) && !isRelated(x, z);
  const chains = badges.transitive ? map(filter(triplesOf(ids), lacksShortcut), createShortcutEdge) : [];
  return uniqBy([...loops, ...reverses, ...chains], edgeKey);
}

/** Three stars: no mistakes and every contract met with its fewest ribbons; two: at most one mistake. */
export const starsFor = (mistakes: number, isThrifty: boolean): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0, isThrifty, isFew: mistakes <= 1 })
    .with({ isClean: true, isThrifty: true }, whenCleanAndThrifty)
    .with({ isFew: true }, whenFew)
    .otherwise(otherwiseOneStar);
