/** Turns parsed OpenLogic chapters plus the curated overlay into prerequisite clauses and a lane layout. */
import { flatMap, fromPairs, groupBy, max, maxBy, memoize, min, omit, sortBy, toPairs, values } from "lodash-es";
import { lanesOf, reduceClauses } from "./derive-helpers.mjs";

const RANK = { wajib: 2, saran: 1 };

/** `@group` stands for "any one of the group's members"; a plain id is a one-member clause. */
const membersOf = (target, groups) => (target.startsWith("@") ? groups[target.slice(1)].members : [target]);

const clauseKey = (clause) => (clause.group ? `@${clause.group}` : clause.any.join("|"));

/** Clauses that come straight from `\olref` counts: backward references, or heavy cross-part ones. */
const refClauses = (cellHeight, context) => {
  const resolveTargetAlias = ([target, weight]) => [
    context.overlay.refAliases[cellHeight.part]?.[target] ?? target,
    weight,
  ];
  const isOtherKnownChapter = ([target]) => context.chapters[target] && target !== cellHeight.id;
  const isBackwardOrHeavyReference = ([target, weight]) => {
    const backward = context.chapters[target].order < cellHeight.order;
    return backward || (weight >= 2 && context.chapters[target].part !== cellHeight.part);
  };
  const createRefClause = ([target, weight]) => ({
    any: [target],
    strength: weight >= 2 && !context.optional.has(target) ? "wajib" : "saran",
    via: "rujukan",
    weight,
  });
  return toPairs(context.refs[cellHeight.id] ?? {})
    .map(resolveTargetAlias)
    .filter(isOtherKnownChapter)
    .filter(isBackwardOrHeavyReference)
    .map(createRefClause);
};

const curatedClauses = (cellHeight, context) => {
  const createCuratedClause = ([strength, target]) => ({
    any: membersOf(target, context.overlay.groups),
    ...(target.startsWith("@") ? { group: target.slice(1) } : {}),
    strength,
    via: "kurasi",
  });
  return (context.overlay.prereqs[cellHeight.id] ?? []).map(createCuratedClause);
};

const readStrengthRank = (clause) => RANK[clause.strength];
const isRujukan = (clause) => clause.via === "rujukan";
const createMergeClause = (same) => {
  const best = maxBy(same, readStrengthRank);
  return { ...best, via: same.some(isRujukan) ? "rujukan" : "kurasi" };
};

/** One clause per target: the stronger strength wins, and a text reference outranks curation. */
const mergeClauses = (clauses) => values(groupBy(clauses, clauseKey)).map(createMergeClause);

const assertAcyclic = (byId) => {
  const visit = (id, trail) => {
    if (trail.includes(id)) throw new Error(`Prerequisite cycle: ${[...trail, id].join(" → ")}`);
    const visitClauseMembers = (clause) => {
      const visitMember = (member) => visit(member, [...trail, id]);
      return clause.any.forEach(visitMember);
    };
    byId[id].forEach(visitClauseMembers);
  };
  const startVisitAtChapter = (id) => visit(id, []);
  Object.keys(byId).forEach(startVisitAtChapter);
};

/** Column = longest prerequisite chain; a choice clause counts its earliest member. */
const layersOf = (byId) => {
  const measureChapterLayer = (id) => {
    const measureClauseLayer = (clause) => min(clause.any.map(layer)) + 1;
    return byId[id].length ? max(byId[id].map(measureClauseLayer)) : 0;
  };
  const layer = memoize(measureChapterLayer);
  const pairChapterWithLayer = (id) => [id, layer(id)];
  return fromPairs(Object.keys(byId).map(pairChapterWithLayer));
};

const omitClauseWeight = (clause) => omit(clause, "weight");
const accumulateReferenceCount = (total, targetWeights) => total + Object.keys(targetWeights).length;

export function deriveCurriculum(parsed, overlay) {
  const excluded = new Set(overlay.excludedParts);
  const isIncludedPart = (part) => !excluded.has(part.id);
  // Parts go round the tree in overlay.partOrder, chosen so that parts which lean on each other sit side by side
  // and the lines between them stay short; a part left out of the list keeps its book place after the listed ones.
  const partRank = (part) => {
    const rank = (overlay.partOrder ?? []).indexOf(part.id);
    return rank === -1 ? Number.MAX_SAFE_INTEGER : rank;
  };
  const parts = sortBy(parsed.parts.filter(isIncludedPart), partRank);
  const createChapter = (id) => [id, parsed.chapters[id]];
  const chapters = fromPairs(flatMap(parts, "chapters").map(createChapter));
  const context = { refs: parsed.refs, chapters, overlay, optional: new Set(overlay.optional) };
  const pairChapterWithClauses = (chapter) => [
    chapter.id,
    mergeClauses([...refClauses(chapter, context), ...curatedClauses(chapter, context)]),
  ];
  const merged = fromPairs(values(chapters).map(pairChapterWithClauses));
  assertAcyclic(merged);
  const clauses = reduceClauses(merged);
  const layer = layersOf(clauses);
  const { lanes, rowOf } = lanesOf(parts, layer);
  const createNode = (chapter) => ({
    id: chapter.id,
    part: chapter.part,
    name: overlay.names[chapter.id] ?? chapter.title,
    title: chapter.title,
    optional: context.optional.has(chapter.id),
    column: layer[chapter.id],
    row: rowOf[chapter.id],
    prereqs: clauses[chapter.id].map(omitClauseWeight),
    sections: chapter.sections,
  });
  const nodes = sortBy(values(chapters), "order").map(createNode);
  const parsedRefCount = values(parsed.refs).reduce(accumulateReferenceCount, 0);
  return { lanes, nodes, parsedRefCount };
}
