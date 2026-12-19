import { find, includes, reduce } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { sail } from "./rulebook";
import { berthIsle, fleetOf, sourceIsle } from "./rules";
import type { SessionState } from "./state";
import { fill, say, sideVars } from "./text";
import type { Card, Labels, RuleStep, Spec } from "./types";

/**
 * Rules for endless fleets. A card names a rule; choosing it sails every
 * drawn boat by the rule, one after another (boats whose berth lies beyond
 * the drawn quay leave a tag behind). If a boat finds no berth or two boats
 * reach one berth, the rule fails on the drawn boats already: the boats come
 * home and the card turns grey. If nothing fails, the drawn boats prove
 * nothing yet, so the toast gives the general reason the rule never fails.
 * "Impossible" is right only where the level says so (Cantor's theorem).
 */
export function createRuling(spec: Spec, labels: Labels, state: SessionState, flow: Flow, tween: Tweener) {
  const { wait } = tween;
  const { ruleClash, ruleLost, triedCard, ruleGood, exploreNote, claimRuleWrong } = labels;
  const { toast, mistake, finish, idle, sync } = flow;

  const failText = (ruleStep: RuleStep, { why }: Card, lost: string[], clash: { readonly to: string; readonly from: string[] } | undefined) => {
    const vars = sideVars(labels, spec, ruleStep.side);
    const head = clash
      ? fill(ruleClash, { ...vars, x: say(labels, clash.from[0]), y: say(labels, clash.from[1]), berth: say(labels, clash.to) })
      : fill(ruleLost, { ...vars, boat: say(labels, lost[0] ?? "") });
    return `${head} ${why}`;
  };

  const choose = async (ruleStep: RuleStep, index: number) => {
    const { cards, explore } = ruleStep;
    const card = cards[index];
    if (!card) return;
    if (includes(state.tried, index)) return toast(triedCard, "info");
    const boats = fleetOf(spec, sourceIsle(ruleStep.side)).items;
    const result = sail(card.rule, boats, fleetOf(spec, berthIsle(ruleStep.side)).kind);
    Object.assign(state, { isBusy: true, selected: null, flash: null, tried: [...state.tried, index] });
    await reduce(
      result.voyages,
      (chain, { to, from }) =>
        chain.then(async () => {
          if (to !== null) state.moor = { ...state.moor, [ruleStep.side]: { ...state.moor[ruleStep.side], [from]: to } };
          else state.lost = { ...state.lost, [ruleStep.side]: [...state.lost[ruleStep.side], from] };
          sync();
          await wait(0.14);
        }),
      Promise.resolve()
    );
    const drawn = fleetOf(spec, berthIsle(ruleStep.side)).items;
    const clash = find(result.clashes, ({ to }) => includes(drawn, to)) ?? result.clashes[0];
    if (!clash && result.lost.length === 0) {
      state.isBusy = false;
      return void finish(fill(ruleGood, { why: card.why }), null, null, 3);
    }
    const ids = clash ? [clash.to] : [];
    const flash = { a: berthIsle(ruleStep.side) === "a" ? ids : [], b: berthIsle(ruleStep.side) === "b" ? ids : [], tone: "bad" as const };
    const text = failText(ruleStep, card, result.lost, clash);
    if (explore) {
      state.flash = flash;
      toast(`${text} ${exploreNote}`, "info");
    } else mistake(text, flash, null);
    await wait(2.2);
    if (state.isDone) return;
    Object.assign(state, { isBusy: false, flash: null, moor: { ...state.moor, [ruleStep.side]: {} }, lost: { ...state.lost, [ruleStep.side]: [] } });
    sync();
  };

  const claim = (ruleStep: RuleStep) => {
    const { impossible, claimWhy } = ruleStep;
    if (impossible) return void finish(claimWhy ?? "", null, null, 3);
    mistake(fill(claimRuleWrong, sideVars(labels, spec, ruleStep.side)), null, null);
  };

  const guard = <T extends unknown[]>(action: (ruleStep: RuleStep, ...args: T) => unknown) => (...args: T) => {
    const step = flow.step();
    if (!idle() || step.kind !== "rule") return;
    void action(step, ...args);
  };

  return { choose: guard(choose), claim: guard(claim) };
}

export type Ruling = ReturnType<typeof createRuling>;

