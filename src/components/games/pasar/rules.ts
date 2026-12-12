import { every, filter, find, flatMap, includes, map, some, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { PROPS, type ContractSpec, type Edge, type Prop } from "./types";

/**
 * Pure rules of the market. The stalls are the set A, the ribbons on the water
 * are the relation R ⊆ A²: a ribbon x→y means ⟨x, y⟩ ∈ R (written Rxy).
 */

export const edgeKey = ([x, y]: Edge) => `${x}>${y}`;
export const sameEdge = (a: Edge, b: Edge) => a[0] === b[0] && a[1] === b[1];
export const hasEdge = (edges: Edge[], e: Edge) => some(edges, (f) => sameEdge(f, e));

/** A counter-example: the stalls that break a badge (z only for transitivity). */
export interface Witness {
  x: string;
  y: string;
  z?: string;
}

export interface BadgeResult {
  prop: Prop;
  /** The contract wants the badge (true) or forbids it (false). */
  want: boolean;
  ok: boolean;
  witness: Witness | null;
}

export interface Verdict {
  results: BadgeResult[];
  /** Player ribbons on the water (gold guild ribbons excluded). */
  laid: number;
  thrifty: boolean;
  ok: boolean;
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
export const demanded = (c: ContractSpec) => filter(PROPS, (p) => c.badges[p] !== undefined);

/** Every ribbon on the water: gold guild ribbons plus the player's. */
export const allEdges = (c: ContractSpec, laid: Edge[]) => [...(c.fixed ?? []), ...laid];

export function inspect(ids: string[], c: ContractSpec, laid: Edge[]): Verdict {
  const edges = allEdges(c, laid);
  const results = map(demanded(c), (prop): BadgeResult => {
    const w = witness(prop, ids, edges);
    const want = !!c.badges[prop];
    return { prop, want, ok: (w === null) === want, witness: w };
  });
  const thrifty = !c.exact || laid.length <= c.par;
  return { results, laid: laid.length, thrifty, ok: every(results, "ok") && thrifty };
}

/**
 * Ribbons the demanded badges oblige right now: missing loops (reflexive),
 * missing reverses (symmetric) and missing shortcuts x→z of chains x→y→z
 * (transitive). Laying one may oblige the next.
 */
export function obligations(ids: string[], c: ContractSpec, laid: Edge[]): Edge[] {
  const edges = allEdges(c, laid);
  const R = (x: string, y: string) => hasEdge(edges, [x, y]);
  const loops = c.badges.reflexive ? map(filter(ids, (x) => !R(x, x)), (x): Edge => [x, x]) : [];
  const reverses = c.badges.symmetric ? map(filter(edges, ([x, y]) => !R(y, x)), ([x, y]): Edge => [y, x]) : [];
  const chains = c.badges.transitive
    ? map(
        filter(triplesOf(ids), ({ x, y, z }) => R(x, y) && R(y, z) && !R(x, z)),
        ({ x, z }): Edge => [x, z]
      )
    : [];
  return uniqBy([...loops, ...reverses, ...chains], edgeKey);
}

export const isFixed = (c: ContractSpec, e: Edge) => hasEdge(c.fixed ?? [], e);
export const isBanned = (c: ContractSpec, e: Edge) => hasEdge(c.banned ?? [], e);
export const isLoop = ([x, y]: Edge) => x === y;
export const involves = (e: Edge, id: string) => includes(e, id);

/** Three stars: no mistakes and every contract met with its fewest ribbons; two: at most one mistake. */
export const starsFor = (mistakes: number, thrifty: boolean): 1 | 2 | 3 =>
  match({ clean: mistakes === 0, thrifty, few: mistakes <= 1 })
    .with({ clean: true, thrifty: true }, () => 3 as const)
    .with({ few: true }, () => 2 as const)
    .otherwise(() => 1 as const);
