import { filter, includes, map } from "lodash-es";
import type { EquinumerosityInfinitePreset, EquinumerosityRule } from "@/data/schema/equinumerosity-lab";
import { applyRule, listing, numberText, shownRow, type RuleReport } from "./equinumerosity-math";

/** How many members of each endless row the mat shows. */
export const SHOWN = 7;

const describeLeftMember = (x: number) => ({ id: String(x), text: numberText(x) });
const describeRightMember = (y: number) => ({ id: String(y), text: numberText(y) });

/**
 * The first members of two endless rows and the cords of a rule between them: a cord to every image on the
 * drawn row, a dashed stub (with the number) to an image off it. Only real witnesses are marked: the two members
 * sharing an image, and a member nobody reaches.
 */
export function endlessRows(
  preset: EquinumerosityInfinitePreset,
  rule: EquinumerosityRule,
  representative: RuleReport
) {
  const xValues = listing(preset.from, SHOWN);
  const yValues = shownRow(preset.to, SHOWN);
  const imageOf = (x: number) => applyRule(rule, x);
  const onRow = (x: number) => includes(yValues, imageOf(x));
  const low = yValues[0] ?? 0;
  const linkToImage = (x: number) => ({ from: String(x), to: String(imageOf(x)) });
  const isOffRow = (x: number) => !onRow(x);
  const createStub = (x: number) => ({ from: String(x), text: numberText(imageOf(x)), isLeftward: imageOf(x) < low });
  return {
    left: map(xValues, describeLeftMember),
    right: map(yValues, describeRightMember),
    links: map(filter(xValues, onRow), linkToImage),
    stubs: map(filter(xValues, isOffRow), createStub),
    report: {
      missing: [],
      doubled: [],
      shared: representative.clash
        ? [
            {
              to: String(representative.clash.image),
              from: String(representative.clash.firstMember),
              from2: String(representative.clash.secondMember),
            },
          ]
        : [],
      idle: representative.miss !== null ? [String(representative.miss)] : [],
    },
    endless: { isLeft: true, isRight: true, isRightBefore: preset.to === "int" },
  };
}
