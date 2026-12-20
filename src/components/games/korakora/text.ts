import { constant, flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import { apply } from "./rulebook";
import { fleetOf, sourceIsle } from "./rules";
import { shown } from "./sets";
import type { Isle, Labels, Side, Specification, Step, Verdict, PlanStep, RuleStep, Card, ChainStep } from "./types";

const VERDICTS: Verdict[] = ["eq", "less", "more"];
const SIDES: Side[] = ["ab", "ba"];

/** Turns ids and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** An element as written in the world (⟨n, m⟩, −3, ∅, {0,1}). */
export const say = ({ pairText, emptySet }: Labels, id: string) => shown(id, pairText, emptySet);

export const isleName = ({ firstIsland, secondIsland }: Labels, isle: Isle) =>
  isle === "first" ? firstIsland : secondIsland;

/** Names used in a side's messages: the sailing fleet, the other island, both sets. */
export function sideVariables(labels: Labels, specification: Specification, side: Side) {
  const from = sourceIsle(side);
  const to: Isle = from === "first" ? "second" : "first";
  return {
    fleet: isleName(labels, from),
    other: isleName(labels, to),
    from: fleetOf(specification, from).set,
    to: fleetOf(specification, to).set,
  };
}

/** A verdict plaque, e.g. "ℕ ≈ ℕ × ℕ". */
export const verdictText = (labels: Labels, { first, second }: Specification, verdict: Verdict) =>
  fill(labels.verdict[verdict], { a: first.set, b: second.set });

const createCardPlaque = ({ sign }: Card, index: number) => ({ id: `card:${index}`, text: sign });

/** The plaques of a step, in order, with the id each click reports. */
export function plaquesOf(labels: Labels, specification: Specification, step: Step): { id: string; text: string }[] {
  const { claimPlaque, chainTrace, chainForward, chainBackward } = labels;
  const whenPlanPlaques = ({ claim }: PlanStep) => (claim ? [{ id: "claim", text: claimPlaque }] : []);
  const whenRulePlaques = ({ cards, claim }: RuleStep) => [
    ...map(cards, createCardPlaque),
    ...(claim ? [{ id: "claim", text: claimPlaque }] : []),
  ];
  const whenPutus = () => {
    const createVerdictPlaque = (verdict: Verdict) => ({
      id: `verdict:${verdict}`,
      text: verdictText(labels, specification, verdict),
    });
    return map(VERDICTS, createVerdictPlaque);
  };
  const whenChainPlaques = () => [
    { id: "trace", text: chainTrace },
    { id: "use:f", text: chainForward },
    { id: "use:g", text: chainBackward },
  ];
  return match(step)
    .with({ kind: "plan" }, whenPlanPlaques)
    .with({ kind: "rule" }, whenRulePlaques)
    .with({ kind: "putus" }, whenPutus)
    .with({ kind: "chain" }, whenChainPlaques)
    .exhaustive();
}

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, specification: Specification, step: Step, ask = 0) {
  const { introPlan, introHand, introRule, introPutus, introChain } = labels;
  const whenPlanIntro = ({ count, side }: PlanStep) =>
    fill(count === undefined ? introPlan : introHand, { ...sideVariables(labels, specification, side), n: count ?? 0 });
  const whenRuleIntro = ({ side }: RuleStep) => fill(introRule, sideVariables(labels, specification, side));
  const whenChainIntro = ({ asks }: ChainStep) => fill(introChain, { a: say(labels, asks[ask] ?? "") });
  const general = match(step)
    .with({ kind: "plan" }, whenPlanIntro)
    .with({ kind: "rule" }, whenRuleIntro)
    .with({ kind: "putus" }, constant(introPutus))
    .with({ kind: "chain" }, whenChainIntro)
    .exhaustive();
  return step.say && ask === 0 ? `${step.say} ${general}` : general;
}

/** Every text a slot of the level may show (boats, berths, tags), for the layout. */
export function slotTexts(labels: Labels, specification: Specification) {
  const { first, second, steps } = specification;
  const { lostTag, farTag, dots } = labels;
  const items = [...first.items, ...second.items];
  const createTarget = (step: Step) => {
    if (step.kind !== "rule") return [];
    const listCardTargets = ({ rule }: Card) => {
      const applyItem = (item: string) => apply(rule, item);
      return map(fleetOf(specification, sourceIsle(step.side)).items, applyItem);
    };
    return flatMap(step.cards, listCardTargets);
  };
  const targets = flatMap(steps, createTarget);
  const listFixedTargets = (side: Side) => {
    const rule = specification.fixed?.[side];
    if (!rule) return [];
    const applyItem = (item: string) => apply(rule, item);
    return map(fleetOf(specification, sourceIsle(side)).items, applyItem);
  };
  const fixed = flatMap(SIDES, listFixedTargets);
  const createTag = (character: string | null) =>
    character === null ? lostTag : fill(farTag, { to: say(labels, character) });
  const tags = map([...targets, ...fixed], createTag);
  const writeItemText = (id: string) => say(labels, id);
  return [...map(items, writeItemText), ...tags, dots];
}
