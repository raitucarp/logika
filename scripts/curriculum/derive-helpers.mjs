import { countBy, flatMap, fromPairs, groupBy, intersection, max, memoize, uniq, values } from "lodash-es";

const isWajib = (clause) => clause.strength === "wajib";

/** Drops clauses already implied by the other required clauses, so the drawing keeps only direct links. */
export const reduceClauses = (byId) => {
  const collectReachableChapters = (id) => {
    const direct = byId[id].filter(isWajib);
    const listReachedByClause = (clause) => [...clause.any, ...clauseReach(clause)];
    return uniq(flatMap(direct, listReachedByClause));
  };
  const reach = memoize(collectReachableChapters);
  const clauseReach = (clause) => {
    const reachFromMember = (member) => [member, ...reach(member)];
    return intersection(...clause.any.map(reachFromMember));
  };
  const dropImpliedClauses = (id) => {
    const required = byId[id].filter(isWajib);
    const implied = (clause) => {
      const isCoveredByOther = (other) => other !== clause && clauseReach(other).includes(clause.any[0]);
      return clause.any.length === 1 && required.some(isCoveredByOther);
    };
    const isNotImplied = (clause) => !implied(clause);
    return [id, byId[id].filter(isNotImplied)];
  };
  return fromPairs(Object.keys(byId).map(dropImpliedClauses));
};

/** One horizontal lane per part, in book order; chapters sharing a column inside a lane stack downward. */
export const lanesOf = (parts, layer) => {
  const stackPartLane = (accumulator, part) => {
    const readChapterLayer = (id) => layer[id];
    const stacks = groupBy(part.chapters, readChapterLayer);
    const createRow = (ids) => {
      const pairChapterWithRow = (id, index) => [id, accumulator.next + index];
      return ids.map(pairChapterWithRow);
    };
    const rows = fromPairs(flatMap(values(stacks), createRow));
    const height = max(values(countBy(part.chapters, readChapterLayer)));
    return {
      next: accumulator.next + height,
      lanes: [...accumulator.lanes, { part: part.id, row: accumulator.next, rows: height }],
      rowOf: { ...accumulator.rowOf, ...rows },
    };
  };
  return parts.reduce(stackPartLane, { next: 0, lanes: [], rowOf: {} });
};
