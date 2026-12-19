import { flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { apply } from "./rulebook";
import { fleetOf, sourceIsle } from "./rules";
import { shown } from "./sets";
import type { Isle, Labels, Side, Spec, Step, Verdict } from "./types";

const VERDICTS: Verdict[] = ["eq", "less", "more"];
const SIDES: Side[] = ["ab", "ba"];

/** Turns ids and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** An element as written in the world (⟨n, m⟩, −3, ∅, {0,1}). */
export const say = ({ pairText, emptySet }: Labels, id: string) => shown(id, pairText, emptySet);

export const isleName = ({ islandA, islandB }: Labels, isle: Isle) => (isle === "a" ? islandA : islandB);

/** Names used in a side's messages: the sailing fleet, the other island, both sets. */
export function sideVars(labels: Labels, spec: Spec, side: Side) {
  const from = sourceIsle(side);
  const to: Isle = from === "a" ? "b" : "a";
  return { fleet: isleName(labels, from), other: isleName(labels, to), from: fleetOf(spec, from).set, to: fleetOf(spec, to).set };
}

/** A verdict plaque, e.g. "ℕ ≈ ℕ × ℕ". */
export const verdictText = (labels: Labels, { a, b }: Spec, verdict: Verdict) => fill(labels.verdict[verdict], { a: a.set, b: b.set });

/** The plaques of a step, in order, with the id each click reports. */
export function plaquesOf(labels: Labels, spec: Spec, step: Step): { id: string; text: string }[] {
  const { claimPlaque, chainTrace, chainF, chainG } = labels;
  return match(step)
    .with({ kind: "plan" }, ({ claim }) => (claim ? [{ id: "claim", text: claimPlaque }] : []))
    .with({ kind: "rule" }, ({ cards, claim }) => [
      ...map(cards, ({ sign }, index) => ({ id: `card:${index}`, text: sign })),
      ...(claim ? [{ id: "claim", text: claimPlaque }] : []),
    ])
    .with({ kind: "putus" }, () => map(VERDICTS, (verdict) => ({ id: `verdict:${verdict}`, text: verdictText(labels, spec, verdict) })))
    .with({ kind: "chain" }, () => [
      { id: "trace", text: chainTrace },
      { id: "use:f", text: chainF },
      { id: "use:g", text: chainG },
    ])
    .exhaustive();
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, spec: Spec, step: Step, ask = 0) {
  const { introPlan, introHand, introRule, introPutus, introChain } = labels;
  const general = match(step)
    .with({ kind: "plan" }, ({ count, side }) => fill(count === undefined ? introPlan : introHand, { ...sideVars(labels, spec, side), n: count ?? 0 }))
    .with({ kind: "rule" }, ({ side }) => fill(introRule, sideVars(labels, spec, side)))
    .with({ kind: "putus" }, () => introPutus)
    .with({ kind: "chain" }, ({ asks }) => fill(introChain, { a: say(labels, asks[ask] ?? "") }))
    .exhaustive();
  return step.say && ask === 0 ? `${step.say} ${general}` : general;
}

/** Every text a slot of the level may show (boats, berths, tags), for the layout. */
export function slotTexts(labels: Labels, spec: Spec) {
  const { a, b, steps } = spec;
  const { lostTag, farTag, dots } = labels;
  const items = [...a.items, ...b.items];
  const targets = flatMap(steps, (step) => (step.kind === "rule" ? flatMap(step.cards, ({ rule }) => map(fleetOf(spec, sourceIsle(step.side)).items, (item) => apply(rule, item))) : []));
  const fixed = flatMap(SIDES, (side) => {
    const rule = spec.fixed?.[side];
    return rule ? map(fleetOf(spec, sourceIsle(side)).items, (item) => apply(rule, item)) : [];
  });
  const tags = map([...targets, ...fixed], (character) => (character === null ? lostTag : fill(farTag, { to: say(labels, character) })));
  return [...map(items, (id) => say(labels, id)), ...tags, dots];
}
