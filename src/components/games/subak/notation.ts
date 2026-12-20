import { constant, find, isString, join, map, sortBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CropKind, CropSpecification, Labels, SetExpression, Specification } from "./types";
import { sourceById, type Clash, type Evaluation, type PlotResult } from "./rules";

interface WhenWithUnionInput {
  union: SetExpression[];
}

interface WhenWithInterInput {
  inter: SetExpression[];
}

interface WhenWithDifferenceInput {
  difference: [SetExpression, SetExpression];
}

interface WhenWithWrongInput {
  wrong: PlotResult;
}

interface WhenWithClashInput {
  clash: Clash;
}

/** Turns set expressions into in-world Unicode tags and KaTeX for explanations. */

interface Operations {
  readonly union: string;
  readonly inter: string;
  readonly difference: string;
  readonly bigUnion: string;
  readonly bigInter: string;
  readonly name: (id: string) => string;
  readonly family: string;
}

const TEX_OPERATIONS = {
  union: " \\cup ",
  inter: " \\cap ",
  difference: " \\setminus ",
  bigUnion: "\\bigcup ",
  bigInter: "\\bigcap ",
};

const isCompound = (expression: SetExpression) =>
  !isString(expression) &&
  !match(expression).with({ union: "*" }, { inter: "*" }, constant(true)).otherwise(constant(false));

const render = (expression: SetExpression, operations: Operations): string => {
  const { name, bigUnion, family, bigInter, difference } = operations;
  const wrap = (otherExpression: SetExpression) =>
    isCompound(otherExpression) ? `(${render(otherExpression, operations)})` : render(otherExpression, operations);
  const whenSourceId = (id: string) => name(id);
  const whenWithUnion = ({ union }: WhenWithUnionInput) => join(map(union, wrap), operations.union);
  const whenWithInter = ({ inter }: WhenWithInterInput) => join(map(inter, wrap), operations.inter);
  const whenWithDifference = ({ difference: [firstExpression, secondExpression] }: WhenWithDifferenceInput) =>
    `${wrap(firstExpression)}${difference}${wrap(secondExpression)}`;
  return match(expression)
    .with(P.string, whenSourceId)
    .with({ union: "*" }, constant(`${bigUnion}${family}`))
    .with({ inter: "*" }, constant(`${bigInter}${family}`))
    .with({ union: P.array() }, whenWithUnion)
    .with({ inter: P.array() }, whenWithInter)
    .with({ difference: P.array() }, whenWithDifference)
    .otherwise(constant(""));
};

const sourceName = (specification: Specification, id: string) => sourceById(specification, id)?.name ?? id;
const sourceTex = (specification: Specification, id: string) => {
  const source = sourceById(specification, id);
  return source?.tex ?? source?.name ?? id;
};

export const tagOf = (
  expression: SetExpression,
  specification: Specification,
  { operationUnion, operationInter, operationDifference, bigUnion, bigInter }: Labels
) => {
  const readSourceName = (id: string) => sourceName(specification, id);
  return render(expression, {
    union: operationUnion,
    inter: operationInter,
    difference: operationDifference,
    bigUnion,
    bigInter,
    name: readSourceName,
    family: specification.familyName ?? "",
  });
};

export const texOf = (expression: SetExpression, specification: Specification) => {
  const writeSourceFormula = (id: string) => sourceTex(specification, id);
  return render(expression, { ...TEX_OPERATIONS, name: writeSourceFormula, family: specification.familyTex ?? "" });
};

/** Label floating over a plot, e.g. "∈ A∩B" or "∉ A∪B". */
export const cropTag = ({ dry, need }: CropSpecification, specification: Specification, labels: Labels) =>
  `${dry ? labels.operationNotIn : labels.operationIn} ${tagOf(need, specification, labels)}`;

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const cropName = (kind: CropKind, { cropPadi, cropJagung, cropKacang, cropCabai, cropPura }: Labels) =>
  match(kind)
    .with("padi", constant(cropPadi))
    .with("jagung", constant(cropJagung))
    .with("kacang", constant(cropKacang))
    .with("cabai", constant(cropCabai))
    .with("pura", constant(cropPura))
    .exhaustive();

export const namesText = (ids: string[], specification: Specification, { noWater, and }: Labels) => {
  const readSourceName = (id: string) => sourceName(specification, id);
  return ids.length === 0 ? noWater : join(map(ids, readSourceName), ` ${and} `);
};

/** The index set I as KaTeX (`\{1, 3\}` or `\emptyset`) and as plain HUD text. */
export const indexTex = (ids: string[]) => (ids.length === 0 ? "\\emptyset" : `\\{${join(sortBy(ids), ", ")}\\}`);
export const indexText = (ids: string[], { emptyIndex }: Labels) =>
  ids.length === 0 ? emptyIndex : `{${join(sortBy(ids), ", ")}}`;

export const explainPlot = ({ crop, wet }: PlotResult, specification: Specification, labels: Labels) =>
  fill(crop.dry ? labels.whyWet : labels.whyMissing, {
    crop: cropName(crop.kind, labels),
    need: texOf(crop.need, specification),
    wet: namesText(wet, specification, labels),
  });

export const explainClash = ({ pair, tiles }: Clash, specification: Specification, { whyDisjoint }: Labels) =>
  fill(whyDisjoint, { a: sourceTex(specification, pair[0]), b: sourceTex(specification, pair[1]), n: tiles.length });

/** Kind explanation of the first thing that went wrong in a release. */
export function explain(gameEvent: Evaluation, specification: Specification, labels: Labels) {
  const { clashes, plots } = gameEvent;
  const clash = clashes[0];
  const isNotOk = ({ isOk }: PlotResult) => !isOk;
  const wrong = find(plots, isNotOk);
  const whenWithWrong = ({ wrong: result }: WhenWithWrongInput) => explainPlot(result, specification, labels);
  const whenWithClash = ({ clash }: WhenWithClashInput) => explainClash(clash, specification, labels);
  return match({ clash, wrong })
    .with({ wrong: P.nonNullable }, whenWithWrong)
    .with({ clash: P.nonNullable }, whenWithClash)
    .otherwise(constant(""));
}
