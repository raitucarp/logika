import {
  filter,
  find,
  flatMap,
  fromPairs,
  includes,
  isEmpty,
  map,
  max,
  mean,
  range,
  reduce,
  some,
  times,
} from "lodash-es";
import { match } from "ts-pattern";
import type { TreesLink, TreesShapeSource, TreesNode } from "@/data/schema/trees-lab";
import type { IsRootNodeInput, WhenBinaryInput, WhenLinksInput } from "./tree-tree-math-types";

/** A finite tree given by its knots and the lines from each parent up to its children (the successors). */
export interface TreeShape {
  /** `label` is drawn inside the knot (short), `name` is used in the lists beside the drawing. */
  readonly nodes: { id: string; label: string; name: string }[];
  readonly links: TreesLink[];
}

const createString = (length: number) => {
  const writeBinaryString = (index: number) => (length === 0 ? "" : index.toString(2).padStart(length, "0"));
  return times(2 ** length, writeBinaryString);
};

/** Every 0/1 string of length at most `depth`, ordered by extension; the empty string is the root. */
export function binaryShape(depth: number, emptyLabel: string): TreeShape {
  const strings = flatMap(range(depth + 1), createString);
  const idOf = (bits: string) => `s${bits}`;
  const createStringNode = (string: string) => ({
    id: idOf(string),
    label: string === "" ? emptyLabel : string,
    name: string === "" ? emptyLabel : string,
  });
  const isLengthBelowDepth = (string: string) => string.length < depth;
  const linkToBothBits = (bits: string) => {
    const linkToBit = (bit: string) => ({ from: idOf(bits), to: idOf(bits + bit) });
    return map(["0", "1"], linkToBit);
  };
  return {
    nodes: map(strings, createStringNode),
    links: flatMap(filter(strings, isLengthBelowDepth), linkToBothBits),
  };
}

const createNamedNode = ({ id, name }: TreesNode) => ({ id, label: id, name });

export const shapeFrom = (source: TreesShapeSource, emptyLabel: string): TreeShape => {
  const whenLinks = ({ nodes, links }: WhenLinksInput) => ({ nodes: map(nodes, createNamedNode), links });
  const whenBinary = ({ depth }: WhenBinaryInput) => binaryShape(depth, emptyLabel);
  return match(source).with({ kind: "links" }, whenLinks).with({ kind: "binary" }, whenBinary).exhaustive();
};

export const childrenOf = ({ links }: TreeShape, x: string) => map(filter(links, { from: x }), "to");
export const parentOf = ({ links }: TreeShape, x: string) => find(links, { to: x })?.from ?? null;
export const rootOf = (shape: TreeShape) => {
  const isRootNode = ({ id }: IsRootNodeInput) => parentOf(shape, id) === null;
  return find(shape.nodes, isRootNode)?.id ?? "";
};

/** The chain {y : y ≤ x}, listed from the root up to x itself. */
export function ancestorsOf(shape: TreeShape, x: string): string[] {
  const up = (y: string, accumulator: string[]): string[] => {
    const parent = parentOf(shape, y);
    return parent === null || includes(accumulator, parent) ? accumulator : up(parent, [parent, ...accumulator]);
  };
  return up(x, [x]);
}

/** Every y with x < y: the knots that can be reached by climbing from x. */
export const descendantsOf = (shape: TreeShape, x: string): string[] => {
  const createDescendant = (child: string) => [child, ...descendantsOf(shape, child)];
  return flatMap(childrenOf(shape, x), createDescendant);
};

/** In a finite tree the branches (maximal chains) run from the root to a knot with no successor. */
export const branchesOf = (shape: TreeShape): string[][] => {
  const isLeafNode = ({ id }: IsRootNodeInput) => isEmpty(childrenOf(shape, id));
  const readAncestors = ({ id }: IsRootNodeInput) => ancestorsOf(shape, id);
  return map(filter(shape.nodes, isLeafNode), readAncestors);
};

export const branchesThrough = (shape: TreeShape, x: string) => {
  const isInBranch = (branch: string[]) => includes(branch, x);
  return filter(branchesOf(shape), isInBranch);
};

export const maxBranching = (shape: TreeShape) => {
  const readNodeLength = ({ id }: IsRootNodeInput) => childrenOf(shape, id).length;
  return max(map(shape.nodes, readNodeLength)) ?? 0;
};

export interface TreeSpot {
  /** Horizontal slot: leaves get 0, 1, 2… from left to right; a parent sits above the middle of its children. */
  readonly slot: number;
  readonly depth: number;
}

interface Accumulator {
  readonly spots: [string, TreeSpot][];
  readonly next: number;
  readonly mine: number[];
}

/** Classic tidy layout: leaves in depth-first order, each inner knot centred over its children. */
export function treeLayout(shape: TreeShape): { spots: Record<string, TreeSpot>; slots: number; depth: number } {
  const place = (x: string, depth: number, next: number): { spots: [string, TreeSpot][]; next: number } => {
    const kids = childrenOf(shape, x);
    if (isEmpty(kids)) return { spots: [[x, { slot: next, depth }]], next: next + 1 };
    const placeNextChild = (accumulator: Accumulator, child: string) => {
      const sub = place(child, depth + 1, accumulator.next);
      return {
        spots: [...accumulator.spots, ...sub.spots],
        next: sub.next,
        mine: [...accumulator.mine, sub.spots[0][1].slot],
      };
    };
    const done = reduce(kids, placeNextChild, { spots: [], next, mine: [] });
    return { spots: [[x, { slot: mean(done.mine), depth }], ...done.spots], next: done.next };
  };
  const all = place(rootOf(shape), 0, 0);
  const spots = fromPairs(all.spots);
  return { spots, slots: all.next, depth: max(map(Object.values(spots), "depth")) ?? 0 };
}

/** True when the picked knot lies on the line from u up to v of a highlighted branch. */
export const onBranch = (branch: string[], { from, to }: TreesLink) => includes(branch, from) && includes(branch, to);

export const anyBranchUses = (branches: string[][], link: TreesLink) => {
  const usesLink = (branch: string[]) => onBranch(branch, link);
  return some(branches, usesLink);
};
