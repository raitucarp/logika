import { every, filter, find, flatMap, includes, map, some, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { PROPS, type ContractSpec, type Edge, type Prop } from "./types";

/**
 * Pure rules of the market. The stalls are the set A, the ribbons on the water
 * are the relation R ⊆ A²: a ribbon x→y means ⟨x, y⟩ ∈ R (written Rxy).
 */

export const edgeKey = ([x, y]: Edge) => `${x}>${y}`;
export const sameEdge = (edge: Edge, otherEdge: Edge) => edge[0] === otherEdge[0] && edge[1] === otherEdge[1];
export const hasEdge = (edges: Edge[], edge: Edge) => some(edges, (candidateEdge) => sameEdge(candidateEdge, edge));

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

const pairsOf = (ids: string[]): Edge[] => flatMap(ids, (x) => map(ids, (y): Edge => [x, y]));
const triplesOf = (ids: string[]) => flatMap(pairsOf(ids), ([x, y]) => map(ids, (z) => ({ x, y, z })));

/** Why R lacks the badge, or null when R has it. */
export function witness(prop: Prop, ids: string[], edges: Edge[]): Witness | null {
  const R = (x: string, y: string) => hasEdge(edges, [x, y]);
  const pair = (test: (x: string, y: string) => boolean) => {
    const hit = find(pairsOf(ids), ([x, y]) => test(x, y));
    return hit ? { x: hit[0], y: hit[1] } : null;
  };
  return match(prop)
    .with("reflexive", () => pair((x, y) => x === y && !R(x, x)))
    .with("irreflexive", () => pair((x, y) => x === y && R(x, x)))
    .with("symmetric", () => pair((x, y) => R(x, y) && !R(y, x)))
    .with("antisymmetric", () => pair((x, y) => x !== y && R(x, y) && R(y, x)))
    .with("asymmetric", () => pair((x, y) => R(x, y) && R(y, x)))
    .with("transitive", () => find(triplesOf(ids), ({ x, y, z }) => R(x, y) && R(y, z) && !R(x, z)) ?? null)
    .with("connected", () => pair((x, y) => x !== y && !R(x, y) && !R(y, x)))
    .exhaustive();
}

export const holds = (prop: Prop, ids: string[], edges: Edge[]) => witness(prop, ids, edges) === null;

/** The badges a contract names, in board order. */
export const demanded = ({ badges }: ContractSpec) => filter(PROPS, (p) => badges[p] !== undefined);

/** Every ribbon on the water: gold guild ribbons plus the player's. */
export const allEdges = ({ fixed }: ContractSpec, laid: Edge[]) => [...(fixed ?? []), ...laid];

export function inspect(ids: string[], contract: ContractSpec, laid: Edge[]): Verdict {
  const { badges, exact, par } = contract;
  const edges = allEdges(contract, laid);
  const results = map(demanded(contract), (prop): BadgeResult => {
    const currentWitness = witness(prop, ids, edges);
    const isWanted = !!badges[prop];
    return { prop, isWanted, isOk: (currentWitness === null) === isWanted, witness: currentWitness };
  });
  const isThrifty = !exact || laid.length <= par;
  return { results, laid: laid.length, isThrifty, isOk: every(results, "isOk") && isThrifty };
}

/**
 * Ribbons the demanded badges oblige right now: missing loops (reflexive),
 * missing reverses (symmetric) and missing shortcuts x→z of chains x→y→z
 * (transitive). Laying one may oblige the next.
 */
export function obligations(ids: string[], contract: ContractSpec, laid: Edge[]): Edge[] {
  const { badges } = contract;
  const edges = allEdges(contract, laid);
  const R = (x: string, y: string) => hasEdge(edges, [x, y]);
  const loops = badges.reflexive ? map(filter(ids, (x) => !R(x, x)), (x): Edge => [x, x]) : [];
  const reverses = badges.symmetric ? map(filter(edges, ([x, y]) => !R(y, x)), ([x, y]): Edge => [y, x]) : [];
  const chains = badges.transitive
    ? map(
        filter(triplesOf(ids), ({ x, y, z }) => R(x, y) && R(y, z) && !R(x, z)),
        ({ x, z }): Edge => [x, z]
      )
    : [];
  return uniqBy([...loops, ...reverses, ...chains], edgeKey);
}

export const isFixed = ({ fixed }: ContractSpec, edge: Edge) => hasEdge(fixed ?? [], edge);
export const isBanned = ({ banned }: ContractSpec, edge: Edge) => hasEdge(banned ?? [], edge);
export const isLoop = ([x, y]: Edge) => x === y;
export const involves = (edge: Edge, id: string) => includes(edge, id);

/** Three stars: no mistakes and every contract met with its fewest ribbons; two: at most one mistake. */
export const starsFor = (mistakes: number, isThrifty: boolean): 1 | 2 | 3 =>
  match({ isClean: mistakes === 0, isThrifty, isFew: mistakes <= 1 })
    .with({ isClean: true, isThrifty: true }, () => 3 as const)
    .with({ isFew: true }, () => 2 as const)
    .otherwise(() => 1 as const);
