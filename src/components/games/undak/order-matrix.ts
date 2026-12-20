import { fromPairs, map, reduce } from "lodash-es";
import type { Edge } from "./relations";
import type { Kind } from "./types";

/** 0: no path; 1: a path of ≤ links; 2: a path with at least one < link. */
export type Link = 0 | 1 | 2;

export type Matrix = Record<string, Record<string, Link>>;

export interface Order {
  readonly ids: string[];
  readonly kind: Kind;
  readonly edges: Edge[];
  readonly matrix: Matrix;
}

type LinkBetweenFunction = (x: string, y: string) => Link;

const square = (ids: string[], linkBetween: LinkBetweenFunction): Matrix => {
  const createMatrixRow = (x: string): [string, Record<string, Link>] => {
    const createMatrixCell = (y: string): [string, Link] => [y, linkBetween(x, y)];
    return [x, fromPairs(map(ids, createMatrixCell))];
  };
  return fromPairs(map(ids, createMatrixRow));
};

/** The stricter of two links. */
const stronger = (link: Link, otherLink: Link): Link => (link >= otherLink ? link : otherLink);

const linkOf = (edges: Edge[], x: string, y: string): Link => {
  const accumulateLink = (accumulator: Link, edge: Edge) =>
    edge.x === x && edge.y === y ? stronger(accumulator, edge.isStrict ? 2 : 1) : accumulator;
  return reduce(edges, accumulateLink, 0);
};

/** Transitive closure (Floyd–Warshall): a path through any < link is strict. */
export function closure(ids: string[], edges: Edge[]): Matrix {
  const readDirectLink = (x: string, y: string) => linkOf(edges, x, y);
  const base = square(ids, readDirectLink);
  const linkThroughMiddle = (matrix: Matrix, middleId: string) => {
    const strengthenLink = (x: string, y: string) =>
      stronger(
        matrix[x][y],
        matrix[x][middleId] && matrix[middleId][y] ? stronger(matrix[x][middleId], matrix[middleId][y]) : 0
      );
    return square(ids, strengthenLink);
  };
  return reduce(ids, linkThroughMiddle, base);
}

export const makeOrder = (ids: string[], kind: Kind, edges: Edge[]): Order => ({
  ids,
  kind,
  edges,
  matrix: closure(ids, edges),
});
