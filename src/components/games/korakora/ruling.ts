import { find, includes, reduce } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { sail } from "./rulebook";
import { berthIsle, fleetOf, sourceIsle } from "./rules";
import type { SessionState } from "./state";
import { fill, say, sideVariables } from "./text";
import type { Card, Labels, RuleStep, Specification } from "./types";
import type { Voyage } from "./rulebook";

interface IsInDrawnInput {
  to: string;
}

interface Clash {
  readonly to: string;
  readonly from: string[];
}

type ActionFunction<Value extends unknown[]> = (ruleStep: RuleStep, ...actionArguments: Value) => unknown;

/**
 * Rules for endless fleets. A card names a rule; choosing it sails every
 * drawn boat by the rule, one after another (boats whose berth lies beyond
 * the drawn quay leave a tag behind). If a boat finds no berth or two boats
 * reach one berth, the rule fails on the drawn boats already: the boats come
 * home and the card turns grey. If nothing fails, the drawn boats prove
 * nothing yet, so the toast gives the general reason the rule never fails.
 * "Impossible" is right only where the level says so (Cantor's theorem).
 */
export function createRuling(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  tween: Tweener
) {
  const { wait } = tween;
  const { ruleClash, ruleLost, triedCard, ruleGood, exploreNote, claimRuleWrong } = labels;
  const { toast, mistake, finish, idle, synchronize } = flow;

  const failText = (ruleStep: RuleStep, { why }: Card, lost: string[], clash: Clash | undefined) => {
    const variables = sideVariables(labels, specification, ruleStep.side);
    const head = clash
      ? fill(ruleClash, {
          ...variables,
          x: say(labels, clash.from[0]),
          y: say(labels, clash.from[1]),
          berth: say(labels, clash.to),
        })
      : fill(ruleLost, { ...variables, boat: say(labels, lost[0] ?? "") });
    return `${head} ${why}`;
  };

  const choose = async (ruleStep: RuleStep, index: number) => {
    const { cards, explore } = ruleStep;
    const card = cards[index];
    if (!card) return;
    if (includes(state.tried, index)) return toast(triedCard, "info");
    const boats = fleetOf(specification, sourceIsle(ruleStep.side)).items;
    const result = sail(card.rule, boats, fleetOf(specification, berthIsle(ruleStep.side)).kind);
    Object.assign(state, { isBusy: true, selected: null, flash: null, tried: [...state.tried, index] });
    const chainVoyage = (chain: Promise<void>, { to, from }: Voyage) => {
      const recordVoyage = async () => {
        if (to !== null) state.moor = { ...state.moor, [ruleStep.side]: { ...state.moor[ruleStep.side], [from]: to } };
        else state.lost = { ...state.lost, [ruleStep.side]: [...state.lost[ruleStep.side], from] };
        synchronize();
        await wait(0.14);
      };
      return chain.then(recordVoyage);
    };
    await reduce(result.voyages, chainVoyage, Promise.resolve());
    const drawn = fleetOf(specification, berthIsle(ruleStep.side)).items;
    const isInDrawn = ({ to }: IsInDrawnInput) => includes(drawn, to);
    const clash = find(result.clashes, isInDrawn) ?? result.clashes[0];
    if (!clash && result.lost.length === 0) {
      state.isBusy = false;
      return void finish(fill(ruleGood, { why: card.why }), null, null, 3);
    }
    const ids = clash ? [clash.to] : [];
    const flash = {
      first: berthIsle(ruleStep.side) === "first" ? ids : [],
      second: berthIsle(ruleStep.side) === "second" ? ids : [],
      tone: "bad" as const,
    };
    const text = failText(ruleStep, card, result.lost, clash);
    if (explore) {
      state.flash = flash;
      toast(`${text} ${exploreNote}`, "info");
    } else mistake(text, flash, null);
    await wait(2.2);
    if (state.isDone) return;
    Object.assign(state, {
      isBusy: false,
      flash: null,
      moor: { ...state.moor, [ruleStep.side]: {} },
      lost: { ...state.lost, [ruleStep.side]: [] },
    });
    synchronize();
  };

  const claim = (ruleStep: RuleStep) => {
    const { impossible, claimWhy } = ruleStep;
    if (impossible) return void finish(claimWhy ?? "", null, null, 3);
    mistake(fill(claimRuleWrong, sideVariables(labels, specification, ruleStep.side)), null, null);
  };

  const guard =
    <Value extends unknown[]>(action: ActionFunction<Value>) =>
    (...actionArguments: Value) => {
      const step = flow.step();
      if (!idle() || step.kind !== "rule") return;
      void action(step, ...actionArguments);
    };

  return { choose: guard(choose), claim: guard(claim) };
}

export type Ruling = ReturnType<typeof createRuling>;

