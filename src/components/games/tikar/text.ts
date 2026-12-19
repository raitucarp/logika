import { match } from "ts-pattern";
import { firstDifference, holds } from "./rules";
import type { Cell, Choice, DecodeOrder, Labels, Order, Spec, ToolKind, WeaveOrder } from "./types";

/** Turns crossings, tools and inspection results into in-world Unicode and KaTeX explanations. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

const texOf = ({ tex, members }: Spec, index: number) => tex?.[index] ?? members[index];

export const pairTex = (spec: Spec, [i, j]: Cell) => `\\langle ${texOf(spec, i)}, ${texOf(spec, j)} \\rangle`;
export const pairUni = ({ members }: Spec, [i, j]: Cell) => `⟨${members[i]}, ${members[j]}⟩`;

/** Placeholders every message about crossing ⟨x, y⟩ of an order may use. */
const varsFor = (spec: Spec, { name, test }: WeaveOrder, [i, j]: Cell) => ({
  pair: pairTex(spec, [i, j]),
  swap: pairTex(spec, [j, i]),
  x: texOf(spec, i),
  y: texOf(spec, j),
  name,
  test: fill(test, { x: texOf(spec, i), y: texOf(spec, j) }),
});

/** Why a dyed crossing does not belong to the ordered relation. */
export function explainExtra(spec: Spec, order: WeaveOrder, labels: Labels, [i, j]: Cell) {
  const { whySwap, whyExtra } = labels;
  const { rule, diagNote } = order;
  const vars = varsFor(spec, order, [i, j]);
  return match({ isSwapped: i !== j && holds(spec, rule, [j, i]), isDiagonalShown: i === j && !!diagNote })
    .with({ isSwapped: true }, () => fill(whySwap, vars))
    .with({ isDiagonalShown: true }, () => `${fill(whyExtra, vars)} ${diagNote ?? ""}`)
    .otherwise(() => fill(whyExtra, vars));
}

/** Why a plain crossing still needs dye. */
export const explainMissing = (spec: Spec, order: WeaveOrder, { whyMissing }: Labels, cell: Cell) =>
  fill(whyMissing, varsFor(spec, order, cell));

/** Why a reading of an old mat is wrong: the first crossing where mat and reading disagree. */
export function explainChoice(spec: Spec, order: DecodeOrder, labels: Labels, choice: Choice) {
  const { rule, tex } = choice;
  const { whyChoiceExtra, whyChoiceMissing } = labels;
  const cell = firstDifference(spec, rule, order.rule);
  if (!cell) return "";
  const vars = { choice: tex, pair: pairTex(spec, cell) };
  return holds(spec, rule, cell) ? fill(whyChoiceExtra, vars) : fill(whyChoiceMissing, vars);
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
export const boardLines = ({ kind, customer, sign }: Order, { boardDecode, boardTitle }: Labels) => [fill(kind === "decode" ? boardDecode : boardTitle, { customer }), ...sign];

export const toolText = (kind: ToolKind, n: number, { name }: Spec, labels: Labels) => fill(toolWords(kind, labels).plaque, { n, a: name });

export const choiceText = (sign: string, index: number, isWrong: boolean, { choiceWrong, choiceSign }: Labels) =>
  fill(isWrong ? choiceWrong : choiceSign, { n: index + 1, sign });

/** An axis name broken into its parts (on phones each part is its own line). */
export const nameLines = (text: string) => text.split(" · ");
