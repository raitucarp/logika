import { find, isString, join, map, sortBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CropKind, CropSpec, Labels, SetExpr, Spec } from "./types";
import { sourceById, type Clash, type Evaluation, type PlotResult } from "./rules";

/** Turns set expressions into in-world Unicode tags and KaTeX for explanations. */

interface Ops {
  union: string;
  inter: string;
  diff: string;
  bigUnion: string;
  bigInter: string;
  name: (id: string) => string;
  family: string;
}

const TEX_OPS = { union: " \\cup ", inter: " \\cap ", diff: " \\setminus ", bigUnion: "\\bigcup ", bigInter: "\\bigcap " };

const isCompound = (e: SetExpr) => !isString(e) && !match(e).with({ union: "*" }, { inter: "*" }, () => true).otherwise(() => false);

const render = (e: SetExpr, ops: Ops): string => {
  const wrap = (c: SetExpr) => (isCompound(c) ? `(${render(c, ops)})` : render(c, ops));
  return match(e)
    .with(P.string, (id) => ops.name(id))
    .with({ union: "*" }, () => `${ops.bigUnion}${ops.family}`)
    .with({ inter: "*" }, () => `${ops.bigInter}${ops.family}`)
    .with({ union: P.array() }, ({ union }) => join(map(union, wrap), ops.union))
    .with({ inter: P.array() }, ({ inter }) => join(map(inter, wrap), ops.inter))
    .with({ diff: P.array() }, ({ diff: [a, b] }) => `${wrap(a)}${ops.diff}${wrap(b)}`)
    .otherwise(() => "");
};

const sourceName = (spec: Spec, id: string) => sourceById(spec, id)?.name ?? id;
const sourceTex = (spec: Spec, id: string) => {
  const src = sourceById(spec, id);
  return src?.tex ?? src?.name ?? id;
};

export const tagOf = (e: SetExpr, spec: Spec, labels: Labels) =>
  render(e, {
    union: labels.opUnion,
    inter: labels.opInter,
    diff: labels.opDiff,
    bigUnion: labels.bigUnion,
    bigInter: labels.bigInter,
    name: (id) => sourceName(spec, id),
    family: spec.familyName ?? "",
  });

export const texOf = (e: SetExpr, spec: Spec) =>
  render(e, { ...TEX_OPS, name: (id) => sourceTex(spec, id), family: spec.familyTex ?? "" });

/** Label floating over a plot, e.g. "∈ A∩B" or "∉ A∪B". */
export const cropTag = (crop: CropSpec, spec: Spec, labels: Labels) =>
  `${crop.dry ? labels.opNotIn : labels.opIn} ${tagOf(crop.need, spec, labels)}`;

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const cropName = (kind: CropKind, labels: Labels) =>
  match(kind)
    .with("padi", () => labels.cropPadi)
    .with("jagung", () => labels.cropJagung)
    .with("kacang", () => labels.cropKacang)
    .with("cabai", () => labels.cropCabai)
    .with("pura", () => labels.cropPura)
    .exhaustive();

export const namesText = (ids: string[], spec: Spec, labels: Labels) =>
  ids.length === 0 ? labels.noWater : join(map(ids, (id) => sourceName(spec, id)), ` ${labels.and} `);

/** The index set I as KaTeX (`\{1, 3\}` or `\emptyset`) and as plain HUD text. */
export const indexTex = (ids: string[]) => (ids.length === 0 ? "\\emptyset" : `\\{${join(sortBy(ids), ", ")}\\}`);
export const indexText = (ids: string[], labels: Labels) =>
  ids.length === 0 ? labels.emptyIndex : `{${join(sortBy(ids), ", ")}}`;

export const explainPlot = (plot: PlotResult, spec: Spec, labels: Labels) =>
  fill(plot.crop.dry ? labels.whyWet : labels.whyMissing, {
    crop: cropName(plot.crop.kind, labels),
    need: texOf(plot.crop.need, spec),
    wet: namesText(plot.wet, spec, labels),
  });

export const explainClash = (clash: Clash, spec: Spec, labels: Labels) =>
  fill(labels.whyDisjoint, { a: sourceTex(spec, clash.pair[0]), b: sourceTex(spec, clash.pair[1]), n: clash.tiles.length });

/** Kind explanation of the first thing that went wrong in a release. */
export function explain(ev: Evaluation, spec: Spec, labels: Labels) {
  const clash = ev.clashes[0];
  const wrong = find(ev.plots, (p) => !p.ok);
  return match({ clash, wrong })
    .with({ wrong: P.nonNullable }, ({ wrong: w }) => explainPlot(w, spec, labels))
    .with({ clash: P.nonNullable }, ({ clash: c }) => explainClash(c, spec, labels))
    .otherwise(() => "");
}
