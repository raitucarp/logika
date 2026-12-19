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
export const setText = (spec: Spec, ids: string[], { emptySet }: Labels) =>
  ids.length === 0 ? emptySet : `{${join(map(ids, (id) => nameOf(spec, id)), ", ")}}`;

/** Placeholders every message about cabinet `c` (and thing `x`) may use. */
export const varsFor = (spec: Spec, c: string, x = "") => ({
  c: nameOf(spec, c),
  ct: texOf(spec, c),
  x: x ? nameOf(spec, x) : "",
  hall: spec.hall?.name ?? "",
});

/** "$K \in K$ atau $K \notin K$" for the self answers that keep the cabinet consistent. */
export const branchText = (spec: Spec, c: string, answers: boolean[], { or }: Labels) => {
  const tex = texOf(spec, c);
  return join(
    map(answers, (isOtherTrue) => (isOtherTrue ? `$ ${tex} \\in ${tex} $` : `$ ${tex} \\notin ${tex} $`)),
    or
  );
};

/** Kind explanation of why a cabinet breaks its rule (first problem only). */
export function explainResult(spec: Spec, world: World, labels: Labels, cabinetResult: CabinetResult) {
  const { id, isParadox } = cabinetResult;
  const { whyParadoxIn, whyParadoxOut, whyExtraSelf, whyMissingSelf, whyOutside, whyExtra, whyMissing } = labels;
  const pred = cabinetById(spec, id)?.rule?.pred;
  const extra = head(cabinetResult.extra);
  const missing = head(cabinetResult.missing);
  const vars = (x = "") => varsFor(spec, id, x);
  const outside = (x: string) => !!pred && satisfies(spec, world, x, pred) && !inDomain(spec, world, id, x);
  return match({ isParadox, isSelfIn: has(world, id, id), isExtraSelf: includes(cabinetResult.extra, id), isMissingSelf: includes(cabinetResult.missing, id) })
    .with({ isParadox: true, isSelfIn: true }, () => fill(whyParadoxIn, vars()))
    .with({ isParadox: true }, () => fill(whyParadoxOut, vars()))
    .with({ isExtraSelf: true }, () => fill(whyExtraSelf, vars()))
    .with({ isMissingSelf: true }, () => fill(whyMissingSelf, vars()))
    .otherwise(() =>
      match({ extra, missing })
        .with({ extra: P.string }, ({ extra: x }) => fill(outside(x) ? whyOutside : whyExtra, vars(x)))
        .with({ missing: P.string }, ({ missing: x }) => fill(whyMissing, vars(x)))
        .otherwise(() => "")
    );
}
