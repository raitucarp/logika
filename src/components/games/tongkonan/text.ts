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

export const claimVars = (c: Claim) => ({
  m: c.m,
  n: c.n,
  o: overlapArea(c),
  b: bareArea(c),
  os: 2 * c.n - c.m,
  bs: c.m - c.n,
  mm: c.m * c.m,
  nn: c.n * c.n,
  nn2: 2 * c.n * c.n,
  r: c.m / 2,
});

export const claimSign = (labels: Labels, c: Claim) => fill(labels.claimSign, claimVars(c));
export const countSign = (labels: Labels, c: Claim) => fill(labels.countSign, claimVars(c));

/** Three claims to guess from before a cut: the right one, its flip, and a near miss. */
export function guesses(c: Claim): string[] {
  const o = 2 * c.n - c.m;
  const b = c.m - c.n;
  const all = uniq([`${o}/${b}`, `${b}/${o}`, `${c.n}/${b}`, `${b}/${c.n}`]);
  return sortBy(take(all, 3), (id) => {
    const [p, q] = id.split("/").map(Number);
    return p / q;
  });
}

const tools = (labels: Labels, ids: ("below" | "above" | "test" | "flag")[]) => map(ids, (t) => ({ id: `tool:${t}`, text: labels.tool[t] }));

/** The plaques a step shows in a given state. */
export function plaquesOf(labels: Labels, step: Step, state: Pick<SessionState, "claim" | "guessed">): PlaqueItem[] {
  return match(step)
    .with({ kind: "lay" }, () => [])
    .with({ kind: "compare" }, () => map(VERDICTS, (v) => ({ id: `verdict:${v}`, text: labels.verdict[v] })))
    .with({ kind: "descend" }, (s) =>
      s.predict && !state.guessed && !atBottom(state.claim)
        ? map(guesses(state.claim), (id) => ({ id: `guess:${id}`, text: fill(labels.guessPlaque, { claim: id }) }))
        : [
            { id: "pick:overlap", text: labels.pickOverlap },
            { id: "pick:bare", text: labels.pickBare },
          ]
    )
    .with({ kind: "parity" }, () => [
      { id: "par:floor", text: labels.pairFloor },
      { id: "par:panel", text: labels.pairPanel },
      { id: "par:halve", text: labels.halve },
    ])
    .with({ kind: "sort" }, () => tools(labels, ["below", "above", "test"]))
    .with({ kind: "least" }, () => tools(labels, ["flag", "test"]))
    .with({ kind: "choice" }, (s) => map(s.options, (text, i) => ({ id: `opt:${i}`, text })))
    .with({ kind: "fill" }, () => [{ id: "fill:gold", text: labels.goldPlaque }])
    .exhaustive();
}

/** Every plaque set the level may show (for the layout), with the claim each descent passes. */
export function allPlaqueSets(labels: Labels, spec: Spec): { step: number; items: PlaqueItem[] }[] {
  const claims = spec.steps.reduce((acc: Claim[], s, i) => [...acc, s.kind === "lay" ? parseClaim(s.claim) : (acc[i - 1] ?? { m: 3, n: 2 })], []);
  const chain = (c: Claim, left: number): Claim[] => (atBottom(c) || left <= 0 ? [c] : [c, ...chain(nextClaim(c), left - 1)]);
  return flatMap(spec.steps, (s, i) =>
    s.kind === "descend"
      ? flatMap(chain(claims[i], 30), (c) => map([false, true], (guessed) => ({ step: i, items: plaquesOf(labels, s, { claim: c, guessed }) })))
      : [{ step: i, items: plaquesOf(labels, s, { claim: claims[i], guessed: false }) }]
  );
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, step: Step, claim: Claim) {
  const general = fill(labels.intro[step.kind], claimVars(claim));
  return step.say ? `${step.say} ${general}` : general;
}
