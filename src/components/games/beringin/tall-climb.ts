import { every, flatMap, map, max, range } from "lodash-es";
import { addressLabel } from "./rules-address";
import { labelWidth, smallestScale, tiersOf } from "./tiers";
import { fill } from "./text";
import type { ClimbLook } from "./look";
import type { Labels, Specification, ClimbRound, StepSpecification, KidSpecification } from "./types";
import { BUD, GAP, name0Of, Rectangle, rectangleAt, screenX, stepOf } from "./tall-screen";

const createRoute = (climbRound: ClimbRound) => {
  const chooseWidestSymbol = () => (climbRound.base === "nat" ? "3" : "1");
  return addressLabel(climbRound.base, map(range(climbRound.steps.length), chooseWidestSymbol).join(""));
};

const readKidCount = (kid: KidSpecification) => (typeof kid[1] === "number" ? kid[1] : 0);

const listStepCounts = ({ kids }: StepSpecification) => map(kids, readKidCount);

const listRoundCounts = ({ steps }: ClimbRound) => flatMap(steps, listStepCounts);

const listRoundKidTotals = ({ steps, kind }: ClimbRound) => {
  const countStepKids = ({ kids }: StepSpecification) => kids.length + (kind === "wide" ? 1 : 0);
  return map(steps, countStepKids);
};

/** Bonar's row: columns wide enough for the longest route and chip, alternating heights when allowed. */
export function tallClimb(
  specification: Specification,
  labels: Labels,
  lineHeight: number,
  isStagger: boolean
): { look: ClimbLook; rectangles: Rectangle[] } {
  const rounds = specification.climb?.rounds ?? [];
  const routes = map(rounds, createRoute);
  const counts = flatMap(rounds, listRoundCounts);
  const chips = [
    labels.chipCut,
    labels.chipFog,
    labels.chipInf,
    fill(labels.chipCount, { n: max(counts) ?? 9 }),
    fill(labels.chipDead, { n: max(counts) ?? 9 }),
  ];
  const labelWidthCharacter = (character: string) => labelWidth(character, lineHeight);
  const width = max(map([...routes, ...chips], labelWidthCharacter)) ?? 1;
  const kidCount = max(flatMap(rounds, listRoundKidTotals)) ?? 1;
  const step = stepOf(lineHeight);
  const limit = isStagger ? 4 : 2;
  const row = (deltaX: number, rowSize: number) => {
    const createRowItem = (index: number) => ({ x: (index - (rowSize - 1) / 2) * deltaX, width, height: 2 });
    return tiersOf(map(range(rowSize), createRowItem), GAP);
  };
  const fits = (deltaX: number) => {
    const doesRowFit = (index: number) => {
      const isTierWithinLimit = (tier: number) => tier + 2 <= limit;
      return every(row(deltaX, index), isTierWithinLimit);
    };
    return every(range(1, kidCount + 1), doesRowFit);
  };
  const deltaX = smallestScale(2 * BUD + GAP, width + 2 * GAP, fits);
  const nameY = name0Of(lineHeight);
  const deltaY = Math.max(1.45, (screenX * nameY + lineHeight / 2 + 0.3) / screenX);
  const lift = (index: number, rowSize: number) => (row(deltaX, rowSize)[index] ?? 0) * step;
  const y = 0.9;
  const createKid = (index: number) => {
    const x = (index - (kidCount - 1) / 2) * deltaX;
    const top = y + deltaY + nameY + lift(index, kidCount);
    return [
      rectangleAt(x, screenX * top, width, lineHeight, "kid"),
      rectangleAt(x, screenX * (top + step + 0.04), width, lineHeight, "chip"),
      rectangleAt(x, screenX * (y + deltaY), 2 * BUD, 2 * BUD, "perch", false),
    ];
  };
  const kids = flatMap(range(kidCount), createKid);
  const rectangles = [
    ...kids,
    rectangleAt(0, screenX * (y + nameY), width, lineHeight, "bonar"),
    rectangleAt(0, screenX * y, 2 * BUD, 2 * BUD, "perch", false),
    rectangleAt(0, 0, 0.5, 0.1, "trunk", false),
  ];
  const fog = nameY + 2 * step + step + 0.04 + lineHeight / 2 + 0.3;
  return {
    look: { deltaX, deltaY, nameY, lift, chip: step + 0.04, fog, fogWidth: (kidCount - 1) * deltaX + width + 1 },
    rectangles,
  };
}
