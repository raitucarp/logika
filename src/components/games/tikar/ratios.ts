import { flatMap, map, max, maxBy } from "lodash-es";
import { boardLines, choiceText, fill, nameLines, toolText } from "./text";
import type { TextRatios } from "./plan";
import type { Labels, Spec } from "./types";

/** Width ratios of every text the phone layout must hold, measured by `measure` (sprite width at size 1). */
export function textRatios(spec: Spec, labels: Labels, measure: (text: string) => number): TextRatios {
  const { rowsSign, colsSign, bellSign } = labels;
  const { members, orders, name } = spec;
  const widest = maxBy(members, measure) ?? "";
  const choices = flatMap(orders, (order) =>
    order.kind === "decode" ? flatMap(order.choices, ({ sign }, index) => [choiceText(sign, index, false, labels), choiceText(sign, index, true, labels)]) : []
  );
  const nameRatios = (text: string) => ({ one: measure(text), split: map(nameLines(text), measure) });
  const slots = [...map(spec.tools, ({ kind, uses }) => toolText(kind, uses, spec, labels)), ...choices];
  return {
    members: map(members, measure),
    pair: measure(`⟨${widest}, ${widest}⟩`),
    board: map(orders, (order) => map(boardLines(order, labels), measure)),
    rows: nameRatios(fill(rowsSign, { a: name })),
    cols: nameRatios(fill(colsSign, { a: name })),
    slots: map(slots, measure),
    slotCount: Math.max(spec.tools.length, max(map(orders, (order) => (order.kind === "decode" ? order.choices.length : 0))) ?? 0, 1),
    bell: measure(bellSign),
  };
}
