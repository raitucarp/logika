import { filter, find, flatMap, fromPairs, groupBy, last, map, reduce, uniqBy, values } from "lodash-es";
import type { Pair, Specification, Testimony } from "./types";

interface IsActiveTestimonyInput {
  testimony: Testimony;
  index: number;
}

/**
 * The relation R on the village A. In kin levels R is the smallest
 * equivalence relation containing the kin testimonies: every villager is
 * kin of themselves (reflexive), a testimony works both ways (symmetric),
 * and chains of testimonies link their ends (transitive). In festival
 * levels R is "same remainder when divided by n". Either way R splits A
 * into classes [x] = {y | Rxy}.
 */

export interface Relation {
  readonly same: (first: string, second: string) => boolean;
  /** The quotient A/R as lists of members. */
  readonly classes: string[][];
}

type Roots = Record<string, string>;

const rootOf = (roots: Roots, x: string): string =>
  roots[x] === undefined || roots[x] === x ? x : rootOf(roots, roots[x]);

const createOwnRoot = (id: string): [string, string] => [id, id];

/** Class representative of every villager after joining the linked pairs (union–find without mutation). */
export function rootsOf(ids: string[], links: Pair[]): Roots {
  const start: Roots = fromPairs(map(ids, createOwnRoot));
  const joinRoots = (roots: Roots, [first, second]: Pair) => {
    const [firstRoot, secondRoot] = [rootOf(roots, first), rootOf(roots, second)];
    return firstRoot === secondRoot ? roots : { ...roots, [firstRoot]: secondRoot };
  };
  const joined = reduce(links, joinRoots, start);
  const createRoot = (id: string): [string, string] => [id, rootOf(joined, id)];
  return fromPairs(map(ids, createRoot));
}

export function kinRelation(ids: string[], links: Pair[]): Relation {
  const roots = rootsOf(ids, links);
  const readRoot = (id: string) => roots[id];
  return {
    same: (first, second) => first === second || (roots[first] !== undefined && roots[first] === roots[second]),
    classes: values(groupBy(ids, readRoot)),
  };
}

const remainder = (x: string, modulus: number) => ((Number(x) % modulus) + modulus) % modulus;

export function moduloRelation(ids: string[], modulus: number): Relation {
  const readRemainder = (id: string) => remainder(id, modulus);
  return {
    same: (first, second) => remainder(first, modulus) === remainder(second, modulus),
    classes: values(groupBy(ids, readRemainder)),
  };
}

export interface Indexed {
  readonly testimony: Testimony;
  readonly index: number;
}

/** Testimonies already known (news held back until enough villagers are housed) and not struck out. */
export const activeOf = ({ testimonies }: Specification, placed: number, struck: number[]): Indexed[] => {
  const createIndexedTestimony = (testimony: Testimony, index: number) => ({ testimony, index });
  const isActiveTestimony = ({ testimony, index }: IsActiveTestimonyInput) =>
    (testimony.after ?? 0) <= placed && !struck.includes(index);
  return filter(map(testimonies ?? [], createIndexedTestimony), isActiveTestimony);
};

const hasKin = ({ testimony }: Indexed) => testimony.kin;
const createKinLink = ({ testimony }: Indexed): Pair => [testimony.first, testimony.second];

export const kinLinks = (list: Indexed[]): Pair[] => map(filter(list, hasKin), createKinLink);

export function relationOf(specification: Specification, placed: number, struck: number[]): Relation {
  const { modulus, villagers } = specification;
  return modulus
    ? moduloRelation(villagers, modulus)
    : kinRelation(villagers, kinLinks(activeOf(specification, placed, struck)));
}

const readPathLast = (path: string[]) => last(path);
const readPathEnd = (path: string[]) => last(path) ?? "";

/** Shortest chain of kin testimonies from a to b (both ends included), or null when none links them. */
export function chainOf(links: Pair[], first: string, second: string): string[] | null {
  const next = (x: string) => {
    const startsAtVillager = (pair: Pair) => pair[0] === x;
    const endsAtVillager = (pair: Pair) => pair[1] === x;
    return [...map(filter(links, startsAtVillager), 1), ...map(filter(links, endsAtVillager), 0)];
  };
  const walk = (paths: string[][], seen: Set<string>): string[] | null => {
    const isLastOfSecond = (path: string[]) => last(path) === second;
    const done = find(paths, isLastOfSecond);
    if (done) return done;
    const extendPath = (path: string[]) => {
      const isUnseenNeighbor = (neighbor: string) => !seen.has(neighbor);
      const appendNeighbor = (neighbor: string) => [...path, neighbor];
      return map(filter(next(last(path) ?? ""), isUnseenNeighbor), appendNeighbor);
    };
    const grown = uniqBy(flatMap(paths, extendPath), readPathLast);
    return grown.length ? walk(grown, new Set([...seen, ...map(grown, readPathEnd)])) : null;
  };
  return walk([[first]], new Set([first]));
}

const listTestimonyPair = ({ testimony }: Indexed) => [testimony.first, testimony.second];

/** "Not kin" testimonies that a chain of kin testimonies contradicts. */
export const clashesOf = (list: Indexed[]): Indexed[] => {
  const relation = kinRelation(flatMap(list, listTestimonyPair), kinLinks(list));
  const isClashingTestimony = ({ testimony }: Indexed) =>
    !testimony.kin && relation.same(testimony.first, testimony.second);
  return filter(list, isClashingTestimony);
};

/** Striking testimony `i` settles every contradiction among the known testimonies. */
export const strikeSettles = (specification: Specification, placed: number, struck: number[], index: number) =>
  clashesOf(activeOf(specification, placed, [...struck, index])).length === 0;
