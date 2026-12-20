import { match } from "ts-pattern";
import { firstDifference, holds } from "./rules";
import type { Cell, Choice, DecodeOrder, Labels, Order, Specification, ToolKind, WeaveOrder } from "./types";

/** Turns crossings, tools and inspection results into in-world Unicode and KaTeX explanations. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

const texOf = ({ tex, members }: Specification, index: number) => tex?.[index] ?? members[index];

export const pairTex = (specification: Specification, [index, innerIndex]: Cell) =>
  `\\langle ${texOf(specification, index)}, ${texOf(specification, innerIndex)} \\rangle`;
export const pairUniform = ({ members }: Specification, [index, innerIndex]: Cell) =>
  `⟨${members[index]}, ${members[innerIndex]}⟩`;

/** Placeholders every message about crossing ⟨x, y⟩ of an order may use. */
const variablesFor = (specification: Specification, { name, test }: WeaveOrder, [index, innerIndex]: Cell) => ({
  pair: pairTex(specification, [index, innerIndex]),
  swap: pairTex(specification, [innerIndex, index]),
  x: texOf(specification, index),
  y: texOf(specification, innerIndex),
  name,
  test: fill(test, { x: texOf(specification, index), y: texOf(specification, innerIndex) }),
});

/** Why a dyed crossing does not belong to the ordered relation. */
export function explainExtra(
  specification: Specification,
  order: WeaveOrder,
  labels: Labels,
  [index, innerIndex]: Cell
) {
  const { whySwap, whyExtra } = labels;
  const { rule, diagonalNote } = order;
  const variables = variablesFor(specification, order, [index, innerIndex]);
  const whenSwapped = () => fill(whySwap, variables);
  const whenDiagonalShown = () => `${fill(whyExtra, variables)} ${diagonalNote ?? ""}`;
  const otherwiseExtra = () => fill(whyExtra, variables);
  return match({
    isSwapped: index !== innerIndex && holds(specification, rule, [innerIndex, index]),
    isDiagonalShown: index === innerIndex && !!diagonalNote,
  })
    .with({ isSwapped: true }, whenSwapped)
    .with({ isDiagonalShown: true }, whenDiagonalShown)
    .otherwise(otherwiseExtra);
}

/** Why a plain crossing still needs dye. */
export const explainMissing = (specification: Specification, order: WeaveOrder, { whyMissing }: Labels, cell: Cell) =>
  fill(whyMissing, variablesFor(specification, order, cell));

/** Why a reading of an old mat is wrong: the first crossing where mat and reading disagree. */
export function explainChoice(specification: Specification, order: DecodeOrder, labels: Labels, choice: Choice) {
  const { rule, tex } = choice;
  const { whyChoiceExtra, whyChoiceMissing } = labels;
  const cell = firstDifference(specification, rule, order.rule);
  if (!cell) return "";
  const variables = { choice: tex, pair: pairTex(specification, cell) };
  return holds(specification, rule, cell) ? fill(whyChoiceExtra, variables) : fill(whyChoiceMissing, variables);
}

/** Label keys of each tool: plaque (with {n} uses), short name, explanation. */
export const toolWords = (kind: ToolKind, labels: Labels) => {
  const whenDot = () => ({ plaque: labels.toolDot, name: labels.nameDot, note: labels.noteDot });
  const whenRow = () => ({ plaque: labels.toolRow, name: labels.nameRow, note: labels.noteRow });
  const whenColumn = () => ({ plaque: labels.toolColumn, name: labels.nameColumn, note: labels.noteColumn });
  const whenId = () => ({ plaque: labels.toolId, name: labels.nameId, note: labels.noteId });
  const whenLess = () => ({ plaque: labels.toolLess, name: labels.nameLess, note: labels.noteLess });
  const whenGreater = () => ({ plaque: labels.toolGreater, name: labels.nameGreater, note: labels.noteGreater });
  const whenAll = () => ({ plaque: labels.toolAll, name: labels.nameAll, note: labels.noteAll });
  return match(kind)
    .with("dot", whenDot)
    .with("row", whenRow)
    .with("col", whenColumn)
    .with("id", whenId)
    .with("lt", whenLess)
    .with("gt", whenGreater)
    .with("all", whenAll)
    .exhaustive();
};

/** Lines of the order board: who ordered, then the rule. */
export const boardLines = ({ kind, customer, sign }: Order, { boardDecode, boardTitle }: Labels) => [
  fill(kind === "decode" ? boardDecode : boardTitle, { customer }),
  ...sign,
];

export const toolText = (kind: ToolKind, usesLeft: number, { name }: Specification, labels: Labels) =>
  fill(toolWords(kind, labels).plaque, { n: usesLeft, a: name });

export const choiceText = (sign: string, index: number, isWrong: boolean, { choiceWrong, choiceSign }: Labels) =>
  fill(isWrong ? choiceWrong : choiceSign, { n: index + 1, sign });

/** An axis name broken into its parts (on phones each part is its own line). */
export const nameLines = (text: string) => text.split(" · ");
