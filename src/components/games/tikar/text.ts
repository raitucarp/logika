import { match } from "ts-pattern";
import { firstDifference, holds } from "./rules";
import type { Cell, Choice, DecodeOrder, Labels, Order, Spec, ToolKind, WeaveOrder } from "./types";

/** Turns crossings, tools and inspection results into in-world Unicode and KaTeX explanations. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

const texOf = (spec: Spec, i: number) => spec.tex?.[i] ?? spec.members[i];

export const pairTex = (spec: Spec, [i, j]: Cell) => `\\langle ${texOf(spec, i)}, ${texOf(spec, j)} \\rangle`;
export const pairUni = (spec: Spec, [i, j]: Cell) => `⟨${spec.members[i]}, ${spec.members[j]}⟩`;

/** Placeholders every message about crossing ⟨x, y⟩ of an order may use. */
const varsFor = (spec: Spec, order: WeaveOrder, [i, j]: Cell) => ({
  pair: pairTex(spec, [i, j]),
  swap: pairTex(spec, [j, i]),
  x: texOf(spec, i),
  y: texOf(spec, j),
  name: order.name,
  test: fill(order.test, { x: texOf(spec, i), y: texOf(spec, j) }),
});

/** Why a dyed crossing does not belong to the ordered relation. */
export function explainExtra(spec: Spec, order: WeaveOrder, labels: Labels, [i, j]: Cell) {
  const vars = varsFor(spec, order, [i, j]);
  return match({ swapped: i !== j && holds(spec, order.rule, [j, i]), diag: i === j && !!order.diagNote })
    .with({ swapped: true }, () => fill(labels.whySwap, vars))
    .with({ diag: true }, () => `${fill(labels.whyExtra, vars)} ${order.diagNote ?? ""}`)
    .otherwise(() => fill(labels.whyExtra, vars));
}

/** Why a plain crossing still needs dye. */
export const explainMissing = (spec: Spec, order: WeaveOrder, labels: Labels, c: Cell) =>
  fill(labels.whyMissing, varsFor(spec, order, c));

/** Why a reading of an old mat is wrong: the first crossing where mat and reading disagree. */
export function explainChoice(spec: Spec, order: DecodeOrder, labels: Labels, choice: Choice) {
  const c = firstDifference(spec, choice.rule, order.rule);
  if (!c) return "";
  const vars = { choice: choice.tex, pair: pairTex(spec, c) };
  return holds(spec, choice.rule, c) ? fill(labels.whyChoiceExtra, vars) : fill(labels.whyChoiceMissing, vars);
}

/** Label keys of each tool: plaque (with {n} uses), short name, explanation. */
export const toolWords = (kind: ToolKind, labels: Labels) =>
  match(kind)
    .with("dot", () => ({ plaque: labels.toolDot, name: labels.nameDot, note: labels.noteDot }))
    .with("row", () => ({ plaque: labels.toolRow, name: labels.nameRow, note: labels.noteRow }))
    .with("col", () => ({ plaque: labels.toolCol, name: labels.nameCol, note: labels.noteCol }))
    .with("id", () => ({ plaque: labels.toolId, name: labels.nameId, note: labels.noteId }))
    .with("lt", () => ({ plaque: labels.toolLt, name: labels.nameLt, note: labels.noteLt }))
    .with("gt", () => ({ plaque: labels.toolGt, name: labels.nameGt, note: labels.noteGt }))
    .with("all", () => ({ plaque: labels.toolAll, name: labels.nameAll, note: labels.noteAll }))
    .exhaustive();

/** Lines of the order board: who ordered, then the rule. */
export const boardLines = (o: Order, labels: Labels) => [fill(o.kind === "decode" ? labels.boardDecode : labels.boardTitle, { customer: o.customer }), ...o.sign];

export const toolText = (kind: ToolKind, n: number, spec: Spec, labels: Labels) => fill(toolWords(kind, labels).plaque, { n, a: spec.name });

export const choiceText = (sign: string, idx: number, wrong: boolean, labels: Labels) =>
  fill(wrong ? labels.choiceWrong : labels.choiceSign, { n: idx + 1, sign });

/** An axis name broken into its parts (on phones each part is its own line). */
export const nameLines = (text: string) => text.split(" · ");
