import { flatMap, map, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { PlaqueItem } from "./plaques";
import { atBottom, bareArea, nextClaim, overlapArea, parseClaim, VERDICTS, type Claim } from "./rules";
import type { SessionState } from "./state";
import type { Labels, Specification, Step, DescendStep, ChoiceStep } from "./types";
import type { Verdict } from "./rules";

type Tool = "flag" | "below" | "above" | "test";

/** Turns claims and steps into in-world Unicode text, plaques and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const claimVariables = (claim: Claim) => ({
  m: claim.floorSide,
  n: claim.panelSide,
  o: overlapArea(claim),
  b: bareArea(claim),
  os: 2 * claim.panelSide - claim.floorSide,
  bs: claim.floorSide - claim.panelSide,
  mm: claim.floorSide * claim.floorSide,
  nn: claim.panelSide * claim.panelSide,
  nn2: 2 * claim.panelSide * claim.panelSide,
  r: claim.floorSide / 2,
});

export const claimSign = ({ claimSign }: Labels, claim: Claim) => fill(claimSign, claimVariables(claim));
export const countSign = ({ countSign }: Labels, claim: Claim) => fill(countSign, claimVariables(claim));

const measureFraction = (id: string) => {
  const [numerator, denominator] = id.split("/").map(Number);
  return numerator / denominator;
};

/** Three claims to guess from before a cut: the right one, its flip, and a near miss. */
export function guesses(claim: Claim): string[] {
  const { panelSide, floorSide } = claim;
  const overlap = 2 * panelSide - floorSide;
  const bare = floorSide - panelSide;
  const all = uniq([`${overlap}/${bare}`, `${bare}/${overlap}`, `${panelSide}/${bare}`, `${bare}/${panelSide}`]);
  return sortBy(take(all, 3), measureFraction);
}

type ToolsId = "below" | "above" | "test" | "flag";

const tools = (labels: Labels, ids: ToolsId[]) => {
  const createTool = (tool: Tool) => ({ id: `tool:${tool}`, text: labels.tool[tool] });
  return map(ids, createTool);
};

const whenLay = () => [];
const createOptionPlaque = (text: string, index: number) => ({ id: `opt:${index}`, text });
const whenChoice = ({ options }: ChoiceStep) => map(options, createOptionPlaque);

type PlaquesOfState = Pick<SessionState, "claim" | "isGuessed">;

/** The plaques a step shows in a given state. */
export function plaquesOf(labels: Labels, step: Step, state: PlaquesOfState): PlaqueItem[] {
  const { guessPlaque, pickOverlap, pickBare, pairFloor, pairPanel, halve, goldPlaque } = labels;
  const whenCompare = () => {
    const createVerdictPlaque = (verdict: Verdict) => ({ id: `verdict:${verdict}`, text: labels.verdict[verdict] });
    return map(VERDICTS, createVerdictPlaque);
  };
  const whenDescend = ({ predict }: DescendStep) => {
    const createGuessPlaque = (id: string) => ({ id: `guess:${id}`, text: fill(guessPlaque, { claim: id }) });
    return predict && !state.isGuessed && !atBottom(state.claim)
      ? map(guesses(state.claim), createGuessPlaque)
      : [
          { id: "pick:overlap", text: pickOverlap },
          { id: "pick:bare", text: pickBare },
        ];
  };
  const whenParity = () => [
    { id: "par:floor", text: pairFloor },
    { id: "par:panel", text: pairPanel },
    { id: "par:halve", text: halve },
  ];
  const whenSort = () => tools(labels, ["below", "above", "test"]);
  const whenLeast = () => tools(labels, ["flag", "test"]);
  const whenFill = () => [{ id: "fill:gold", text: goldPlaque }];
  return match(step)
    .with({ kind: "lay" }, whenLay)
    .with({ kind: "compare" }, whenCompare)
    .with({ kind: "descend" }, whenDescend)
    .with({ kind: "parity" }, whenParity)
    .with({ kind: "sort" }, whenSort)
    .with({ kind: "least" }, whenLeast)
    .with({ kind: "choice" }, whenChoice)
    .with({ kind: "fill" }, whenFill)
    .exhaustive();
}

/** Every plaque set the level may show (for the layout), with the claim each descent passes. */
export function allPlaqueSets(labels: Labels, specification: Specification): { step: number; items: PlaqueItem[] }[] {
  const { steps } = specification;
  const accumulateClaims = (accumulator: Claim[], step: Step, index: number) => [
    ...accumulator,
    step.kind === "lay" ? parseClaim(step.claim) : (accumulator[index - 1] ?? { floorSide: 3, panelSide: 2 }),
  ];
  const claims = steps.reduce(accumulateClaims, []);
  const chain = (claim: Claim, left: number): Claim[] =>
    atBottom(claim) || left <= 0 ? [claim] : [claim, ...chain(nextClaim(claim), left - 1)];
  const createAllPlaqueSet = (step: Step, index: number) => {
    const createDescentSets = (claim: Claim) => {
      const createDescentSet = (isGuessed: boolean) => ({
        step: index,
        items: plaquesOf(labels, step, { claim, isGuessed }),
      });
      return map([false, true], createDescentSet);
    };
    return step.kind === "descend"
      ? flatMap(chain(claims[index], 30), createDescentSets)
      : [{ step: index, items: plaquesOf(labels, step, { claim: claims[index], isGuessed: false }) }];
  };
  return flatMap(steps, createAllPlaqueSet);
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, step: Step, claim: Claim) {
  const general = fill(labels.intro[step.kind], claimVariables(claim));
  return step.say ? `${step.say} ${general}` : general;
}
