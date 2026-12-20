import { differenceWith, filter, find, includes, indexOf, isEmpty, join, map, reject, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";

/** Stable key of an edge, also used for 3D picking: "1>2". */
export const edgeKey = ({ from, to }: GraphEdge) => `${from}>${to}`;

export const sameEdge = ({ from, to }: GraphEdge, edge: GraphEdge) => from === edge.from && to === edge.to;

export const hasEdge = (edges: GraphEdge[], from: string, to: string) => {
  const isSameEdge = (edge: GraphEdge) => edge.from === from && edge.to === to;
  return some(edges, isSameEdge);
};

/** Lists edges row by row in the order of the harbours (⟨1,1⟩, ⟨1,2⟩, …, ⟨2,1⟩, …). */
export const sortEdges = (order: string[], edges: GraphEdge[]) => {
  const measureEdgeOrder = ({ from, to }: GraphEdge) => indexOf(order, from) * order.length + indexOf(order, to);
  return sortBy(edges, measureEdgeOrder);
};

/** Adds ⟨from, to⟩ if absent, removes it if present. */
export const toggleEdge = (order: string[], edges: GraphEdge[], from: string, to: string): GraphEdge[] =>
  sortEdges(order, hasEdge(edges, from, to) ? reject(edges, { from, to }) : [...edges, { from, to }]);

/** Arrows leaving v (its loop included). */
export const outEdges = (edges: GraphEdge[], vertex: string) => {
  const isFromOfVertex = ({ from }: GraphEdge) => from === vertex;
  return filter(edges, isFromOfVertex);
};

/** Arrows arriving at v (its loop included). */
export const inEdges = (edges: GraphEdge[], vertex: string) => {
  const arrivesAtVertex = ({ to }: GraphEdge) => to === vertex;
  return filter(edges, arrivesAtVertex);
};

export const loopsOf = (edges: GraphEdge[]) => {
  const isLoop = ({ from, to }: GraphEdge) => from === to;
  return filter(edges, isLoop);
};

/** Vertices that no arrow touches: what a graph can have and a bare relation cannot show. */
export const isolatedOf = (vertices: string[], edges: GraphEdge[]) => {
  const isTouchedByEdge = (vertice: string) => {
    const touchesListedVertex = ({ from, to }: GraphEdge) => from === vertice || to === vertice;
    return some(edges, touchesListedVertex);
  };
  return reject(vertices, isTouchedByEdge);
};

/** Can v leave V without breaking E ⊆ V²? Only when no arrow touches it. */
export const canDrop = (edges: GraphEdge[], vertex: string) => {
  const touchesVertex = ({ from, to }: GraphEdge) => from === vertex || to === vertex;
  return !some(edges, touchesVertex);
};

/** Toggles a harbour in V, keeping the harbour order; refuses (returns null) when E ⊆ V² would break. */
export const toggleVertex = (
  order: string[],
  vertices: string[],
  edges: GraphEdge[],
  vertex: string
): string[] | null => {
  const whenVertexPresent = () => {
    const isToggledVertex = (x: string) => x === vertex;
    return canDrop(edges, vertex) ? reject(vertices, isToggledVertex) : null;
  };
  const whenVertexAbsent = () => {
    const isKeptOrToggled = (x: string) => x === vertex || includes(vertices, x);
    return filter(order, isKeptOrToggled);
  };
  return match(includes(vertices, vertex)).with(true, whenVertexPresent).with(false, whenVertexAbsent).exhaustive();
};

/** How far an attempt is from a target edge set. */
export interface EdgeDifference {
  readonly missing: GraphEdge[];
  readonly extra: GraphEdge[];
}

export const differenceEdges = (target: GraphEdge[], attempt: GraphEdge[]): EdgeDifference => ({
  missing: differenceWith(target, attempt, sameEdge),
  extra: differenceWith(attempt, target, sameEdge),
});

export const sameEdges = (first: GraphEdge[], second: GraphEdge[]) => {
  const difference = differenceEdges(first, second);
  return isEmpty(difference.missing) && isEmpty(difference.extra);
};

/** Colour role of an arrow while one harbour is picked. */
export type LaneTone = "idle" | "out" | "in" | "loop" | "dim";

const whenNonePicked = () => "idle" as const;
const whenOutgoingAndIncoming = () => "loop" as const;
const whenOutgoing = () => "out" as const;
const whenIncoming = () => "in" as const;
const otherwiseFaded = () => "dim" as const;

export const laneTone = (picked: string | null, { from, to }: GraphEdge): LaneTone => {
  const otherwiseToneByVertex = (vertex: string) =>
    match({ isOutgoing: from === vertex, isIncoming: to === vertex })
      .with({ isOutgoing: true, isIncoming: true }, whenOutgoingAndIncoming)
      .with({ isOutgoing: true }, whenOutgoing)
      .with({ isIncoming: true }, whenIncoming)
      .otherwise(otherwiseFaded);
  return match(picked).with(null, whenNonePicked).otherwise(otherwiseToneByVertex);
};

/** Cell keys "i-j" (row i = from, column j = to) of the edges, over the listed vertices. */
export const edgesToKeys = (vertices: string[], edges: GraphEdge[]) => {
  const hasListedEnds = ({ from, to }: GraphEdge) => includes(vertices, from) && includes(vertices, to);
  const createEdgesToKey = ({ from, to }: GraphEdge) => `${indexOf(vertices, from)}-${indexOf(vertices, to)}`;
  return map(filter(edges, hasListedEnds), createEdgesToKey);
};

export const pairTex = ({ from, to }: GraphEdge) => `\\langle ${from}, ${to} \\rangle`;

const setTex = (items: string[]) => (isEmpty(items) ? "\\emptyset" : `\\{${join(items, ", ")}\\}`);

/** KaTeX `E = \{⟨1, 2⟩, …\}` (or `= \emptyset`). */
export const edgeSetTex = (edges: GraphEdge[], name = "E") => `${name} = ${setTex(map(edges, pairTex))}`;

/** KaTeX `V = \{1, 2, 3\}`. */
export const vertexSetTex = (vertices: string[], name = "V") => `${name} = ${setTex(vertices)}`;

/** Bare KaTeX list of pairs, e.g. for "arrows leaving 1". */
export const pairListTex = (edges: GraphEdge[]) => join(map(edges, pairTex), ",\\; ");

export const harborName = (harbors: GraphHarbor[], id: string) => find(harbors, { id })?.name ?? id;
