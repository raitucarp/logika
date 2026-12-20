import { constant, head, includes, join, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { inDomain, satisfies } from "./rules";
import { type CabinetResult } from "./rules-types";
import { cabinetById, has, itemById, type World } from "./hall-world";
import type { Labels, Specification } from "./types";

interface WhenWithExtraInput {
  extra: string;
}

interface WhenWithMissingInput {
  missing: string;
}

/** Turns hall state into in-world Unicode text and KaTeX explanations. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const nameOf = (specification: Specification, id: string) =>
  cabinetById(specification, id)?.name ?? itemById(specification, id)?.name ?? id;

export const texOf = (specification: Specification, id: string) => {
  const cab = cabinetById(specification, id);
  return cab ? (cab.tex ?? cab.name) : `\\text{${nameOf(specification, id)}}`;
};

/** A set written out in Unicode, e.g. "{pala, K}" or "∅". */
export const setText = (specification: Specification, ids: string[], { emptySet }: Labels) => {
  const nameOfId = (id: string) => nameOf(specification, id);
  return ids.length === 0 ? emptySet : `{${join(map(ids, nameOfId), ", ")}}`;
};

/** Placeholders every message about cabinet `c` (and thing `x`) may use. */
export const variablesFor = (specification: Specification, cabinetId: string, x = "") => ({
  c: nameOf(specification, cabinetId),
  ct: texOf(specification, cabinetId),
  x: x ? nameOf(specification, x) : "",
  hall: specification.hall?.name ?? "",
});

/** "$K \in K$ atau $K \notin K$" for the self answers that keep the cabinet consistent. */
export const branchText = (specification: Specification, cabinetId: string, answers: boolean[], { or }: Labels) => {
  const tex = texOf(specification, cabinetId);
  const describeSelfAnswer = (isOtherTrue: boolean) =>
    isOtherTrue ? `$ ${tex} \\in ${tex} $` : `$ ${tex} \\notin ${tex} $`;
  return join(map(answers, describeSelfAnswer), or);
};

/** Kind explanation of why a cabinet breaks its rule (first problem only). */
export function explainResult(
  specification: Specification,
  world: World,
  labels: Labels,
  cabinetResult: CabinetResult
) {
  const { id, isParadox } = cabinetResult;
  const { whyParadoxIn, whyParadoxOut, whyExtraSelf, whyMissingSelf, whyOutside, whyExtra, whyMissing } = labels;
  const predicate = cabinetById(specification, id)?.rule?.predicate;
  const extra = head(cabinetResult.extra);
  const missing = head(cabinetResult.missing);
  const variables = (x = "") => variablesFor(specification, id, x);
  const outside = (x: string) =>
    !!predicate && satisfies(specification, world, x, predicate) && !inDomain(specification, world, id, x);
  const whenParadoxInside = () => fill(whyParadoxIn, variables());
  const whenParadox = () => fill(whyParadoxOut, variables());
  const whenExtraSelf = () => fill(whyExtraSelf, variables());
  const whenMissingSelf = () => fill(whyMissingSelf, variables());
  const otherwiseMemberMistake = () => {
    const whenWithExtra = ({ extra: x }: WhenWithExtraInput) => fill(outside(x) ? whyOutside : whyExtra, variables(x));
    const whenWithMissing = ({ missing: x }: WhenWithMissingInput) => fill(whyMissing, variables(x));
    return match({ extra, missing })
      .with({ extra: P.string }, whenWithExtra)
      .with({ missing: P.string }, whenWithMissing)
      .otherwise(constant(""));
  };
  return match({
    isParadox,
    isSelfIn: has(world, id, id),
    isExtraSelf: includes(cabinetResult.extra, id),
    isMissingSelf: includes(cabinetResult.missing, id),
  })
    .with({ isParadox: true, isSelfIn: true }, whenParadoxInside)
    .with({ isParadox: true }, whenParadox)
    .with({ isExtraSelf: true }, whenExtraSelf)
    .with({ isMissingSelf: true }, whenMissingSelf)
    .otherwise(otherwiseMemberMistake);
}
