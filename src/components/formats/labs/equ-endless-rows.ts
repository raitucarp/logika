import { filter, includes, map } from "lodash-es";
import type { EquInfinitePreset, EquRule } from "@/data/schema/equinumerosity-lab";
import { applyRule, listing, numText, shownRow, type RuleReport } from "./equ-math";

/** How many members of each endless row the mat shows. */
export const SHOWN = 7;

/**
 * The first members of two endless rows and the cords of a rule between them: a cord to every image on the
 * drawn row, a dashed stub (with the number) to an image off it. Only real witnesses are marked: the two members
 * sharing an image, and a member nobody reaches.
 */
export function endlessRows(preset: EquInfinitePreset, rule: EquRule, rep: RuleReport) {
  const xs = listing(preset.from, SHOWN);
  const ys = shownRow(preset.to, SHOWN);
  const imageOf = (x: number) => applyRule(rule, x);
  const onRow = (x: number) => includes(ys, imageOf(x));
  const lo = ys[0] ?? 0;
  return {
    left: map(xs, (x) => ({ id: String(x), text: numText(x) })),
    right: map(ys, (y) => ({ id: String(y), text: numText(y) })),
    links: map(filter(xs, onRow), (x) => ({ from: String(x), to: String(imageOf(x)) })),
    stubs: map(filter(xs, (x) => !onRow(x)), (x) => ({ from: String(x), text: numText(imageOf(x)), isLeftward: imageOf(x) < lo })),
    report: {
      missing: [],
      doubled: [],
      shared: rep.clash ? [{ to: String(rep.clash.b), from: String(rep.clash.a), from2: String(rep.clash.a2) }] : [],
      idle: rep.miss !== null ? [String(rep.miss)] : [],
    },
    endless: { isLeft: true, isRight: true, isRightBefore: preset.to === "int" },
  };
}
