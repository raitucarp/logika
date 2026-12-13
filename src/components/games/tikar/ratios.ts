import { flatMap, map, max, maxBy } from "lodash-es";
import { boardLines, choiceText, fill, nameLines, toolText } from "./text";
import type { TextRatios } from "./portrait";
import type { Labels, Spec } from "./types";

/** Width ratios of every text the phone layout must hold, measured by `measure` (sprite width at size 1). */
export function textRatios(spec: Spec, labels: Labels, measure: (text: string) => number): TextRatios {
  const widest = maxBy(spec.members, measure) ?? "";
  const choices = flatMap(spec.orders, (o) =>
    o.kind === "decode" ? flatMap(o.choices, (c, i) => [choiceText(c.sign, i, false, labels), choiceText(c.sign, i, true, labels)]) : []
  );
  const nameRatios = (text: string) => ({ one: measure(text), split: map(nameLines(text), measure) });
  const slots = [...map(spec.tools, (t) => toolText(t.kind, t.uses, spec, labels)), ...choices];
  return {
    members: map(spec.members, measure),
    pair: measure(`⟨${widest}, ${widest}⟩`),
    board: map(spec.orders, (o) => map(boardLines(o, labels), measure)),
    rows: nameRatios(fill(labels.rowsSign, { a: spec.name })),
    cols: nameRatios(fill(labels.colsSign, { a: spec.name })),
    slots: map(slots, measure),
    slotCount: Math.max(spec.tools.length, max(map(spec.orders, (o) => (o.kind === "decode" ? o.choices.length : 0))) ?? 0, 1),
    bell: measure(labels.bellSign),
  };
}
