import { flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { apply } from "./rulebook";
import { fleetOf, sourceIsle } from "./rules";
import { shown } from "./sets";
import type { Isle, Labels, Side, Spec, Step, Verdict } from "./types";

/** Turns ids and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** An element as written in the world (⟨n, m⟩, −3, ∅, {0,1}). */
export const say = (labels: Labels, id: string) => shown(id, labels.pairText, labels.emptySet);

export const isleName = (labels: Labels, isle: Isle) => (isle === "a" ? labels.islandA : labels.islandB);

/** Names used in a side's messages: the sailing fleet, the other island, both sets. */
export function sideVars(labels: Labels, spec: Spec, side: Side) {
  const from = sourceIsle(side);
  const to: Isle = from === "a" ? "b" : "a";
  return { fleet: isleName(labels, from), other: isleName(labels, to), from: fleetOf(spec, from).set, to: fleetOf(spec, to).set };
}

/** A verdict plaque, e.g. "ℕ ≈ ℕ × ℕ". */
export const verdictText = (labels: Labels, spec: Spec, v: Verdict) => fill(labels.verdict[v], { a: spec.a.set, b: spec.b.set });

/** The plaques of a step, in order, with the id each click reports. */
export function plaquesOf(labels: Labels, spec: Spec, step: Step): { id: string; text: string }[] {
  return match(step)
    .with({ kind: "plan" }, (s) => (s.claim ? [{ id: "claim", text: labels.claimPlaque }] : []))
    .with({ kind: "rule" }, (s) => [
      ...map(s.cards, (c, i) => ({ id: `card:${i}`, text: c.sign })),
      ...(s.claim ? [{ id: "claim", text: labels.claimPlaque }] : []),
    ])
    .with({ kind: "putus" }, () => map(["eq", "less", "more"] as Verdict[], (v) => ({ id: `verdict:${v}`, text: verdictText(labels, spec, v) })))
    .with({ kind: "chain" }, () => [
      { id: "trace", text: labels.chainTrace },
      { id: "use:f", text: labels.chainF },
      { id: "use:g", text: labels.chainG },
    ])
    .exhaustive();
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, spec: Spec, step: Step, ask = 0) {
  const general = match(step)
    .with({ kind: "plan" }, (s) => fill(s.count === undefined ? labels.introPlan : labels.introHand, { ...sideVars(labels, spec, s.side), n: s.count ?? 0 }))
    .with({ kind: "rule" }, (s) => fill(labels.introRule, sideVars(labels, spec, s.side)))
    .with({ kind: "putus" }, () => labels.introPutus)
    .with({ kind: "chain" }, (s) => fill(labels.introChain, { a: say(labels, s.asks[ask] ?? "") }))
    .exhaustive();
  return step.say && ask === 0 ? `${step.say} ${general}` : general;
}

/** Every text a slot of the level may show (boats, berths, tags), for the layout. */
export function slotTexts(labels: Labels, spec: Spec) {
  const items = [...spec.a.items, ...spec.b.items];
  const targets = flatMap(spec.steps, (s) => (s.kind === "rule" ? flatMap(s.cards, (c) => map(fleetOf(spec, sourceIsle(s.side)).items, (x) => apply(c.rule, x))) : []));
  const fixed = flatMap(["ab", "ba"] as Side[], (side) => {
    const rule = spec.fixed?.[side];
    return rule ? map(fleetOf(spec, sourceIsle(side)).items, (x) => apply(rule, x)) : [];
  });
  const tags = map([...targets, ...fixed], (t) => (t === null ? labels.lostTag : fill(labels.farTag, { to: say(labels, t) })));
  return [...map(items, (id) => say(labels, id)), ...tags, labels.dots];
}
