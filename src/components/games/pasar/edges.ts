import { includes, some } from "lodash-es";
import { type ContractSpecification, type Edge } from "./types";

/**
 * Pure rules of the market. The stalls are the set A, the ribbons on the water
 * are the relation R ⊆ A²: a ribbon x→y means ⟨x, y⟩ ∈ R (written Rxy).
 */
export const edgeKey = ([x, y]: Edge) => `${x}>${y}`;

export const sameEdge = (edge: Edge, otherEdge: Edge) => edge[0] === otherEdge[0] && edge[1] === otherEdge[1];

export const hasEdge = (edges: Edge[], edge: Edge) => {
  const isWantedEdge = (candidateEdge: Edge) => sameEdge(candidateEdge, edge);
  return some(edges, isWantedEdge);
};

export const isFixed = ({ fixed }: ContractSpecification, edge: Edge) => hasEdge(fixed ?? [], edge);

export const isBanned = ({ banned }: ContractSpecification, edge: Edge) => hasEdge(banned ?? [], edge);

export const isLoop = ([x, y]: Edge) => x === y;

export const involves = (edge: Edge, id: string) => includes(edge, id);
