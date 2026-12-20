/** Turns parsed OpenLogic chapters plus the curated overlay into prerequisite clauses and a lane layout. */
import { countBy, flatMap, fromPairs, groupBy, intersection, max, maxBy, memoize, min, omit, sortBy, toPairs, uniq, values } from "lodash-es";

const RANK = { wajib: 2, saran: 1 };

/** `@group` stands for "any one of the group's members"; a plain id is a one-member clause. */
const membersOf = (target, groups) =>
  target.startsWith("@") ? groups[target.slice(1)].members : [target];

const clauseKey = (c) => (c.group ? `@${c.group}` : c.any.join("|"));

/** Clauses that come straight from `\olref` counts: backward references, or heavy cross-part ones. */
const refClauses = (ch, ctx) =>
  toPairs(ctx.refs[ch.id] ?? {})
    .map(([target, weight]) => [ctx.overlay.refAliases[ch.part]?.[target] ?? target, weight])
    .filter(([t]) => ctx.chapters[t] && t !== ch.id)
    .filter(([t, w]) => {
      const backward = ctx.chapters[t].order < ch.order;
      return backward || (w >= 2 && ctx.chapters[t].part !== ch.part);
    })
    .map(([t, w]) => ({
      any: [t],
      strength: w >= 2 && !ctx.optional.has(t) ? "wajib" : "saran",
      via: "rujukan",
      weight: w,
    }));

const curatedClauses = (ch, ctx) =>
  (ctx.overlay.prereqs[ch.id] ?? []).map(([strength, target]) => ({
    any: membersOf(target, ctx.overlay.groups),
    ...(target.startsWith("@") ? { group: target.slice(1) } : {}),
    strength,
    via: "kurasi",
  }));

/** One clause per target: the stronger strength wins, and a text reference outranks curation. */
const mergeClauses = (clauses) =>
  values(groupBy(clauses, clauseKey)).map((same) => {
    const best = maxBy(same, (c) => RANK[c.strength]);
    return { ...best, via: same.some((c) => c.via === "rujukan") ? "rujukan" : "kurasi" };
  });

/** Drops clauses already implied by the other required clauses, so the drawing keeps only direct links. */
const reduceClauses = (byId) => {
  const reach = memoize((id) => {
    const direct = byId[id].filter((c) => c.strength === "wajib");
    return uniq(flatMap(direct, (c) => [...c.any, ...clauseReach(c)]));
  });
  const clauseReach = (c) => intersection(...c.any.map((m) => [m, ...reach(m)]));
  return fromPairs(
    Object.keys(byId).map((id) => {
      const required = byId[id].filter((c) => c.strength === "wajib");
      const implied = (c) =>
        c.any.length === 1 &&
        required.some((other) => other !== c && clauseReach(other).includes(c.any[0]));
      return [id, byId[id].filter((c) => !implied(c))];
    })
  );
};

const assertAcyclic = (byId) => {
  const visit = (id, trail) => {
    if (trail.includes(id)) throw new Error(`Prerequisite cycle: ${[...trail, id].join(" → ")}`);
    byId[id].forEach((c) => c.any.forEach((m) => visit(m, [...trail, id])));
  };
  Object.keys(byId).forEach((id) => visit(id, []));
};

/** Column = longest prerequisite chain; a choice clause counts its earliest member. */
const layersOf = (byId) => {
  const layer = memoize((id) =>
    byId[id].length ? max(byId[id].map((c) => min(c.any.map(layer)) + 1)) : 0
  );
  return fromPairs(Object.keys(byId).map((id) => [id, layer(id)]));
};

/** One horizontal lane per part, in book order; chapters sharing a column inside a lane stack downward. */
const lanesOf = (parts, layer) =>
  parts.reduce(
    (acc, part) => {
      const stacks = groupBy(part.chapters, (id) => layer[id]);
      const rows = fromPairs(
        flatMap(values(stacks), (ids) => ids.map((id, i) => [id, acc.next + i]))
      );
      const height = max(values(countBy(part.chapters, (id) => layer[id])));
      return {
        next: acc.next + height,
        lanes: [...acc.lanes, { part: part.id, row: acc.next, rows: height }],
        rowOf: { ...acc.rowOf, ...rows },
      };
    },
    { next: 0, lanes: [], rowOf: {} }
  );

export function deriveCurriculum(parsed, overlay) {
  const excluded = new Set(overlay.excludedParts);
  const parts = parsed.parts.filter((p) => !excluded.has(p.id));
  const chapters = fromPairs(
    flatMap(parts, "chapters").map((id) => [id, parsed.chapters[id]])
  );
  const ctx = { refs: parsed.refs, chapters, overlay, optional: new Set(overlay.optional) };
  const merged = fromPairs(
    values(chapters).map((ch) => [ch.id, mergeClauses([...refClauses(ch, ctx), ...curatedClauses(ch, ctx)])])
  );
  assertAcyclic(merged);
  const clauses = reduceClauses(merged);
  const layer = layersOf(clauses);
  const { lanes, rowOf } = lanesOf(parts, layer);
  const nodes = sortBy(values(chapters), "order").map((ch) => ({
    id: ch.id,
    part: ch.part,
    name: overlay.names[ch.id] ?? ch.title,
    title: ch.title,
    optional: ctx.optional.has(ch.id),
    col: layer[ch.id],
    row: rowOf[ch.id],
    prereqs: clauses[ch.id].map((clause) => omit(clause, "weight")),
    sections: ch.sections,
  }));
  const parsedRefCount = values(parsed.refs).reduce((n, r) => n + Object.keys(r).length, 0);
  return { lanes, nodes, parsedRefCount };
}
