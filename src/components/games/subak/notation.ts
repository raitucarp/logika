import { find, isString, join, map, sortBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CropKind, CropSpec, Labels, SetExpr, Spec } from "./types";
import { sourceById, type Clash, type Evaluation, type PlotResult } from "./rules";

/** Turns set expressions into in-world Unicode tags and KaTeX for explanations. */

interface Ops {
  readonly union: string;
  readonly inter: string;
  readonly diff: string;
  readonly bigUnion: string;
  readonly bigInter: string;
  readonly name: (id: string) => string;
  readonly family: string;
}

const TEX_OPS = { union: " \\cup ", inter: " \\cap ", diff: " \\setminus ", bigUnion: "\\bigcup ", bigInter: "\\bigcap " };

const isCompound = (expression: SetExpr) => !isString(expression) && !match(expression).with({ union: "*" }, { inter: "*" }, () => true).otherwise(() => false);

const render = (expression: SetExpr, ops: Ops): string => {
  const { name, bigUnion, family, bigInter, diff } = ops;
  const wrap = (otherExpression: SetExpr) => (isCompound(otherExpression) ? `(${render(otherExpression, ops)})` : render(otherExpression, ops));
  return match(expression)
    .with(P.string, (id) => name(id))
    .with({ union: "*" }, () => `${bigUnion}${family}`)
    .with({ inter: "*" }, () => `${bigInter}${family}`)
    .with({ union: P.array() }, ({ union }) => join(map(union, wrap), ops.union))
    .with({ inter: P.array() }, ({ inter }) => join(map(inter, wrap), ops.inter))
    .with({ diff: P.array() }, ({ diff: [a, b] }) => `${wrap(a)}${diff}${wrap(b)}`)
    .otherwise(() => "");
};

const sourceName = (spec: Spec, id: string) => sourceById(spec, id)?.name ?? id;
const sourceTex = (spec: Spec, id: string) => {
  const source = sourceById(spec, id);
  return source?.tex ?? source?.name ?? id;
};

export const tagOf = (expression: SetExpr, spec: Spec, { opUnion, opInter, opDiff, bigUnion, bigInter }: Labels) =>
  render(expression, {
    union: opUnion,
    inter: opInter,
    diff: opDiff,
    bigUnion,
    bigInter,
    name: (id) => sourceName(spec, id),
    family: spec.familyName ?? "",
  });

export const texOf = (expression: SetExpr, spec: Spec) =>
  render(expression, { ...TEX_OPS, name: (id) => sourceTex(spec, id), family: spec.familyTex ?? "" });

/** Label floating over a plot, e.g. "∈ A∩B" or "∉ A∪B". */
export const cropTag = ({ dry, need }: CropSpec, spec: Spec, labels: Labels) =>
  `${dry ? labels.opNotIn : labels.opIn} ${tagOf(need, spec, labels)}`;

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const cropName = (kind: CropKind, { cropPadi, cropJagung, cropKacang, cropCabai, cropPura }: Labels) =>
  match(kind)
    .with("padi", () => cropPadi)
    .with("jagung", () => cropJagung)
    .with("kacang", () => cropKacang)
    .with("cabai", () => cropCabai)
    .with("pura", () => cropPura)
    .exhaustive();

export const namesText = (ids: string[], spec: Spec, { noWater, and }: Labels) =>
  ids.length === 0 ? noWater : join(map(ids, (id) => sourceName(spec, id)), ` ${and} `);

/** The index set I as KaTeX (`\{1, 3\}` or `\emptyset`) and as plain HUD text. */
export const indexTex = (ids: string[]) => (ids.length === 0 ? "\\emptyset" : `\\{${join(sortBy(ids), ", ")}\\}`);
export const indexText = (ids: string[], { emptyIndex }: Labels) =>
  ids.length === 0 ? emptyIndex : `{${join(sortBy(ids), ", ")}}`;

export const explainPlot = ({ crop, wet }: PlotResult, spec: Spec, labels: Labels) =>
  fill(crop.dry ? labels.whyWet : labels.whyMissing, {
    crop: cropName(crop.kind, labels),
    need: texOf(crop.need, spec),
    wet: namesText(wet, spec, labels),
  });

export const explainClash = ({ pair, tiles }: Clash, spec: Spec, { whyDisjoint }: Labels) =>
  fill(whyDisjoint, { a: sourceTex(spec, pair[0]), b: sourceTex(spec, pair[1]), n: tiles.length });

/** Kind explanation of the first thing that went wrong in a release. */
export function explain(gameEvent: Evaluation, spec: Spec, labels: Labels) {
  const { clashes, plots } = gameEvent;
  const clash = clashes[0];
  const wrong = find(plots, ({ isOk }) => !isOk);
  return match({ clash, wrong })
    .with({ wrong: P.nonNullable }, ({ wrong: w }) => explainPlot(w, spec, labels))
    .with({ clash: P.nonNullable }, ({ clash: c }) => explainClash(c, spec, labels))
    .otherwise(() => "");
}
