import { differenceWith, filter, find, includes, indexOf, isEmpty, join, map, reject, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";

/** Stable key of an edge, also used for 3D picking: "1>2". */
export const edgeKey = ({ from, to }: GraphEdge) => `${from}>${to}`;

export const sameEdge = ({ from, to }: GraphEdge, b: GraphEdge) => from === b.from && to === b.to;

export const hasEdge = (edges: GraphEdge[], from: string, to: string) =>
  some(edges, (e) => e.from === from && e.to === to);

/** Lists edges row by row in the order of the harbours (⟨1,1⟩, ⟨1,2⟩, …, ⟨2,1⟩, …). */
export const sortEdges = (order: string[], edges: GraphEdge[]) =>
  sortBy(edges, ({ from, to }) => indexOf(order, from) * order.length + indexOf(order, to));

/** Adds ⟨from, to⟩ if absent, removes it if present. */
export const toggleEdge = (order: string[], edges: GraphEdge[], from: string, to: string): GraphEdge[] =>
  sortEdges(order, hasEdge(edges, from, to) ? reject(edges, { from, to }) : [...edges, { from, to }]);

/** Arrows leaving v (its loop included). */
export const outEdges = (edges: GraphEdge[], v: string) => filter(edges, ({ from }) => from === v);

/** Arrows arriving at v (its loop included). */
export const inEdges = (edges: GraphEdge[], v: string) => filter(edges, ({ to }) => to === v);

export const loopsOf = (edges: GraphEdge[]) => filter(edges, ({ from, to }) => from === to);

/** Vertices that no arrow touches: what a graph can have and a bare relation cannot show. */
export const isolatedOf = (vertices: string[], edges: GraphEdge[]) =>
  reject(vertices, (v) => some(edges, ({ from, to }) => from === v || to === v));

/** Can v leave V without breaking E ⊆ V²? Only when no arrow touches it. */
export const canDrop = (edges: GraphEdge[], v: string) => !some(edges, ({ from, to }) => from === v || to === v);

/** Toggles a harbour in V, keeping the harbour order; refuses (returns null) when E ⊆ V² would break. */
export const toggleVertex = (order: string[], vertices: string[], edges: GraphEdge[], v: string): string[] | null =>
  match(includes(vertices, v))
    .with(true, () => (canDrop(edges, v) ? reject(vertices, (x) => x === v) : null))
    .with(false, () => filter(order, (x) => x === v || includes(vertices, x)))
    .exhaustive();

/** How far an attempt is from a target edge set. */
export interface EdgeDiff {
  readonly missing: GraphEdge[];
  readonly extra: GraphEdge[];
}

export const diffEdges = (target: GraphEdge[], attempt: GraphEdge[]): EdgeDiff => ({
  missing: differenceWith(target, attempt, sameEdge),
  extra: differenceWith(attempt, target, sameEdge),
});

export const sameEdges = (a: GraphEdge[], b: GraphEdge[]) => {
  const d = diffEdges(a, b);
  return isEmpty(d.missing) && isEmpty(d.extra);
};

/** Colour role of an arrow while one harbour is picked. */
export type LaneTone = "idle" | "out" | "in" | "loop" | "dim";

export const laneTone = (picked: string | null, { from, to }: GraphEdge): LaneTone =>
  match(picked)
    .with(null, () => "idle" as const)
    .otherwise((v) =>
      match({ isOutgoing: from === v, isIncoming: to === v })
        .with({ isOutgoing: true, isIncoming: true }, () => "loop" as const)
        .with({ isOutgoing: true }, () => "out" as const)
        .with({ isIncoming: true }, () => "in" as const)
        .otherwise(() => "dim" as const)
    );

/** Cell keys "i-j" (row i = from, column j = to) of the edges, over the listed vertices. */
export const edgesToKeys = (vertices: string[], edges: GraphEdge[]) =>
  map(
    filter(edges, ({ from, to }) => includes(vertices, from) && includes(vertices, to)),
    ({ from, to }) => `${indexOf(vertices, from)}-${indexOf(vertices, to)}`
  );

export const pairTex = ({ from, to }: GraphEdge) => `\\langle ${from}, ${to} \\rangle`;

const setTex = (items: string[]) => (isEmpty(items) ? "\\emptyset" : `\\{${join(items, ", ")}\\}`);

/** KaTeX `E = \{⟨1, 2⟩, …\}` (or `= \emptyset`). */
export const edgeSetTex = (edges: GraphEdge[], name = "E") => `${name} = ${setTex(map(edges, pairTex))}`;

/** KaTeX `V = \{1, 2, 3\}`. */
export const vertexSetTex = (vertices: string[], name = "V") => `${name} = ${setTex(vertices)}`;

/** Bare KaTeX list of pairs, e.g. for "arrows leaving 1". */
export const pairListTex = (edges: GraphEdge[]) => join(map(edges, pairTex), ",\\; ");

export const harborName = (harbors: GraphHarbor[], id: string) => find(harbors, { id })?.name ?? id;
