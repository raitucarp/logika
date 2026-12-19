import { filter, find, flatMap, fromPairs, groupBy, last, map, reduce, uniqBy, values } from "lodash-es";
import type { Pair, Spec, Testimony } from "./types";

/**
 * The relation R on the village A. In kin levels R is the smallest
 * equivalence relation containing the kin testimonies: every villager is
 * kin of themselves (reflexive), a testimony works both ways (symmetric),
 * and chains of testimonies link their ends (transitive). In festival
 * levels R is "same remainder when divided by n". Either way R splits A
 * into classes [x] = {y | Rxy}.
 */

export interface Relation {
  readonly same: (a: string, b: string) => boolean;
  /** The quotient A/R as lists of members. */
  readonly classes: string[][];
}

type Roots = Record<string, string>;

const rootOf = (roots: Roots, x: string): string => (roots[x] === undefined || roots[x] === x ? x : rootOf(roots, roots[x]));

/** Class representative of every villager after joining the linked pairs (union–find without mutation). */
export function rootsOf(ids: string[], links: Pair[]): Roots {
  const start: Roots = fromPairs(map(ids, (id) => [id, id]));
  const joined = reduce(
    links,
    (roots, [a, b]) => {
      const [ra, rb] = [rootOf(roots, a), rootOf(roots, b)];
      return ra === rb ? roots : { ...roots, [ra]: rb };
    },
    start
  );
  return fromPairs(map(ids, (id) => [id, rootOf(joined, id)]));
}

export function kinRelation(ids: string[], links: Pair[]): Relation {
  const roots = rootsOf(ids, links);
  return {
    same: (a, b) => a === b || (roots[a] !== undefined && roots[a] === roots[b]),
    classes: values(groupBy(ids, (id) => roots[id])),
  };
}

const remainder = (x: string, n: number) => ((Number(x) % n) + n) % n;

export function modRelation(ids: string[], n: number): Relation {
  return {
    same: (a, b) => remainder(a, n) === remainder(b, n),
    classes: values(groupBy(ids, (id) => remainder(id, n))),
  };
}

export interface Indexed {
  readonly t: Testimony;
  readonly i: number;
}

/** Testimonies already known (news held back until enough villagers are housed) and not struck out. */
export const activeOf = ({ testimonies }: Spec, placed: number, struck: number[]): Indexed[] =>
  filter(
    map(testimonies ?? [], (testimony, index) => ({ t: testimony, i: index })),
    ({ t, i }) => (t.after ?? 0) <= placed && !struck.includes(i)
  );

export const kinLinks = (list: Indexed[]): Pair[] => map(filter(list, ({ t }) => t.kin), ({ t }): Pair => [t.a, t.b]);

export function relationOf(spec: Spec, placed: number, struck: number[]): Relation {
  const { modulus, villagers } = spec;
  return modulus ? modRelation(villagers, modulus) : kinRelation(villagers, kinLinks(activeOf(spec, placed, struck)));
}

/** Shortest chain of kin testimonies from a to b (both ends included), or null when none links them. */
export function chainOf(links: Pair[], a: string, b: string): string[] | null {
  const next = (x: string) => [...map(filter(links, (pair) => pair[0] === x), 1), ...map(filter(links, (pair) => pair[1] === x), 0)];
  const walk = (paths: string[][], seen: Set<string>): string[] | null => {
    const done = find(paths, (path) => last(path) === b);
    if (done) return done;
    const grown = uniqBy(
      flatMap(paths, (path) => map(filter(next(last(path) ?? ""), (n) => !seen.has(n)), (n) => [...path, n])),
      (p) => last(p)
    );
    return grown.length ? walk(grown, new Set([...seen, ...map(grown, (p) => last(p) ?? "")])) : null;
  };
  return walk([[a]], new Set([a]));
}

/** "Not kin" testimonies that a chain of kin testimonies contradicts. */
export const clashesOf = (list: Indexed[]): Indexed[] => {
  const rel = kinRelation(
    flatMap(list, ({ t }) => [t.a, t.b]),
    kinLinks(list)
  );
  return filter(list, ({ t }) => !t.kin && rel.same(t.a, t.b));
};

/** Striking testimony `i` settles every contradiction among the known testimonies. */
export const strikeSettles = (spec: Spec, placed: number, struck: number[], index: number) =>
  clashesOf(activeOf(spec, placed, [...struck, index])).length === 0;
