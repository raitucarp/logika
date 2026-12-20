import { flatMap, map, max, maxBy } from "lodash-es";
import { boardLines, choiceText, fill, nameLines, toolText } from "./text";
import type { TextRatios } from "./plan";
import type { Labels, Specification, Order, Choice, ToolSpecification } from "./types";

const countChoices = (order: Order) => (order.kind === "decode" ? order.choices.length : 0);

type MeasureFunction = (text: string) => number;

/** Width ratios of every text the phone layout must hold, measured by `measure` (sprite width at size 1). */
export function textRatios(specification: Specification, labels: Labels, measure: MeasureFunction): TextRatios {
  const { rowsSign, columnsSign, bellSign } = labels;
  const { members, orders, name } = specification;
  const widest = maxBy(members, measure) ?? "";
  const createChoice = (order: Order) => {
    const writeChoiceTexts = ({ sign }: Choice, index: number) => [
      choiceText(sign, index, false, labels),
      choiceText(sign, index, true, labels),
    ];
    return order.kind === "decode" ? flatMap(order.choices, writeChoiceTexts) : [];
  };
  const choices = flatMap(orders, createChoice);
  const nameRatios = (text: string) => ({ one: measure(text), split: map(nameLines(text), measure) });
  const writeToolText = ({ kind, uses }: ToolSpecification) => toolText(kind, uses, specification, labels);
  const slots = [...map(specification.tools, writeToolText), ...choices];
  const measureBoardLines = (order: Order) => map(boardLines(order, labels), measure);
  return {
    members: map(members, measure),
    pair: measure(`⟨${widest}, ${widest}⟩`),
    board: map(orders, measureBoardLines),
    rows: nameRatios(fill(rowsSign, { a: name })),
    columns: nameRatios(fill(columnsSign, { a: name })),
    slots: map(slots, measure),
    slotCount: Math.max(specification.tools.length, max(map(orders, countChoices)) ?? 0, 1),
    bell: measure(bellSign),
  };
}
