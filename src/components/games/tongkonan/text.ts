import { flatMap, map, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { PlaqueItem } from "./plaques";
import { atBottom, bareArea, nextClaim, overlapArea, parseClaim, VERDICTS, type Claim } from "./rules";
import type { SessionState } from "./state";
import type { Labels, Spec, Step } from "./types";

/** Turns claims and steps into in-world Unicode text, plaques and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const claimVars = (claim: Claim) => ({
  m: claim.m,
  n: claim.n,
  o: overlapArea(claim),
  b: bareArea(claim),
  os: 2 * claim.n - claim.m,
  bs: claim.m - claim.n,
  mm: claim.m * claim.m,
  nn: claim.n * claim.n,
  nn2: 2 * claim.n * claim.n,
  r: claim.m / 2,
});

export const claimSign = ({ claimSign }: Labels, claim: Claim) => fill(claimSign, claimVars(claim));
export const countSign = ({ countSign }: Labels, claim: Claim) => fill(countSign, claimVars(claim));

/** Three claims to guess from before a cut: the right one, its flip, and a near miss. */
export function guesses(claim: Claim): string[] {
  const { n, m } = claim;
  const o = 2 * n - m;
  const b = m - n;
  const all = uniq([`${o}/${b}`, `${b}/${o}`, `${n}/${b}`, `${b}/${n}`]);
  return sortBy(take(all, 3), (id) => {
    const [p, q] = id.split("/").map(Number);
    return p / q;
  });
}

const tools = (labels: Labels, ids: ("below" | "above" | "test" | "flag")[]) => map(ids, (t) => ({ id: `tool:${t}`, text: labels.tool[t] }));

/** The plaques a step shows in a given state. */
export function plaquesOf(labels: Labels, step: Step, state: Pick<SessionState, "claim" | "isGuessed">): PlaqueItem[] {
  const { guessPlaque, pickOverlap, pickBare, pairFloor, pairPanel, halve, goldPlaque } = labels;
  return match(step)
    .with({ kind: "lay" }, () => [])
    .with({ kind: "compare" }, () => map(VERDICTS, (verdict) => ({ id: `verdict:${verdict}`, text: labels.verdict[verdict] })))
    .with({ kind: "descend" }, ({ predict }) =>
      predict && !state.isGuessed && !atBottom(state.claim)
        ? map(guesses(state.claim), (id) => ({ id: `guess:${id}`, text: fill(guessPlaque, { claim: id }) }))
        : [
            { id: "pick:overlap", text: pickOverlap },
            { id: "pick:bare", text: pickBare },
          ]
    )
    .with({ kind: "parity" }, () => [
      { id: "par:floor", text: pairFloor },
      { id: "par:panel", text: pairPanel },
      { id: "par:halve", text: halve },
    ])
    .with({ kind: "sort" }, () => tools(labels, ["below", "above", "test"]))
    .with({ kind: "least" }, () => tools(labels, ["flag", "test"]))
    .with({ kind: "choice" }, ({ options }) => map(options, (text, index) => ({ id: `opt:${index}`, text })))
    .with({ kind: "fill" }, () => [{ id: "fill:gold", text: goldPlaque }])
    .exhaustive();
}

/** Every plaque set the level may show (for the layout), with the claim each descent passes. */
export function allPlaqueSets(labels: Labels, spec: Spec): { step: number; items: PlaqueItem[] }[] {
  const { steps } = spec;
  const claims = steps.reduce((acc: Claim[], step, index) => [...acc, step.kind === "lay" ? parseClaim(step.claim) : (acc[index - 1] ?? { m: 3, n: 2 })], []);
  const chain = (claim: Claim, left: number): Claim[] => (atBottom(claim) || left <= 0 ? [claim] : [claim, ...chain(nextClaim(claim), left - 1)]);
  return flatMap(steps, (step, index) =>
    step.kind === "descend"
      ? flatMap(chain(claims[index], 30), (claim) => map([false, true], (isGuessed) => ({ step: index, items: plaquesOf(labels, step, { claim, isGuessed }) })))
      : [{ step: index, items: plaquesOf(labels, step, { claim: claims[index], isGuessed: false }) }]
  );
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, step: Step, claim: Claim) {
  const general = fill(labels.intro[step.kind], claimVars(claim));
  return step.say ? `${step.say} ${general}` : general;
}
