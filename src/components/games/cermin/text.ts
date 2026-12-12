import { head, includes, join, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { cabinetById, has, inDomain, itemById, satisfies, type CabinetResult, type World } from "./rules";
import type { Labels, Spec } from "./types";

/** Turns hall state into in-world Unicode text and KaTeX explanations. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const nameOf = (spec: Spec, id: string) => cabinetById(spec, id)?.name ?? itemById(spec, id)?.name ?? id;

export const texOf = (spec: Spec, id: string) => {
  const cab = cabinetById(spec, id);
  return cab ? (cab.tex ?? cab.name) : `\\text{${nameOf(spec, id)}}`;
};

/** A set written out in Unicode, e.g. "{pala, K}" or "∅". */
export const setText = (spec: Spec, ids: string[], labels: Labels) =>
  ids.length === 0 ? labels.emptySet : `{${join(map(ids, (id) => nameOf(spec, id)), ", ")}}`;

/** Placeholders every message about cabinet `c` (and thing `x`) may use. */
export const varsFor = (spec: Spec, c: string, x = "") => ({
  c: nameOf(spec, c),
  ct: texOf(spec, c),
  x: x ? nameOf(spec, x) : "",
  hall: spec.hall?.name ?? "",
});

/** "$K \in K$ atau $K \notin K$" for the self answers that keep the cabinet consistent. */
export const branchText = (spec: Spec, c: string, answers: boolean[], labels: Labels) => {
  const t = texOf(spec, c);
  return join(
    map(answers, (b) => (b ? `$ ${t} \\in ${t} $` : `$ ${t} \\notin ${t} $`)),
    labels.or
  );
};

/** Kind explanation of why a cabinet breaks its rule (first problem only). */
export function explainResult(spec: Spec, world: World, labels: Labels, r: CabinetResult) {
  const pred = cabinetById(spec, r.id)?.rule?.pred;
  const extra = head(r.extra);
  const missing = head(r.missing);
  const vars = (x = "") => varsFor(spec, r.id, x);
  const outside = (x: string) => !!pred && satisfies(spec, world, x, pred) && !inDomain(spec, world, r.id, x);
  return match({ paradox: r.paradox, selfIn: has(world, r.id, r.id), extraSelf: includes(r.extra, r.id), missingSelf: includes(r.missing, r.id) })
    .with({ paradox: true, selfIn: true }, () => fill(labels.whyParadoxIn, vars()))
    .with({ paradox: true }, () => fill(labels.whyParadoxOut, vars()))
    .with({ extraSelf: true }, () => fill(labels.whyExtraSelf, vars()))
    .with({ missingSelf: true }, () => fill(labels.whyMissingSelf, vars()))
    .otherwise(() =>
      match({ extra, missing })
        .with({ extra: P.string }, ({ extra: x }) => fill(outside(x) ? labels.whyOutside : labels.whyExtra, vars(x)))
        .with({ missing: P.string }, ({ missing: x }) => fill(labels.whyMissing, vars(x)))
        .otherwise(() => "")
    );
}
