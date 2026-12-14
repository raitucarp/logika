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
  const { toast, mistake, finish, idle, sync } = flow;

  const failText = (s: RuleStep, card: Card, lost: string[], clash: { to: string; from: string[] } | undefined) => {
    const vars = sideVars(labels, spec, s.side);
    const head = clash
      ? fill(labels.ruleClash, { ...vars, x: say(labels, clash.from[0]), y: say(labels, clash.from[1]), berth: say(labels, clash.to) })
      : fill(labels.ruleLost, { ...vars, boat: say(labels, lost[0] ?? "") });
    return `${head} ${card.why}`;
  };

  const choose = async (s: RuleStep, i: number) => {
    const card = s.cards[i];
    if (!card) return;
    if (includes(state.tried, i)) return toast(labels.triedCard, "info");
    const boats = fleetOf(spec, sourceIsle(s.side)).items;
    const result = sail(card.rule, boats, fleetOf(spec, berthIsle(s.side)).kind);
    Object.assign(state, { busy: true, selected: null, flash: null, tried: [...state.tried, i] });
    await reduce(
      result.voyages,
      (chain, v) =>
        chain.then(async () => {
          if (v.to !== null) state.moor = { ...state.moor, [s.side]: { ...state.moor[s.side], [v.from]: v.to } };
          else state.lost = { ...state.lost, [s.side]: [...state.lost[s.side], v.from] };
          sync();
          await tween.wait(0.14);
        }),
      Promise.resolve()
    );
    const drawn = fleetOf(spec, berthIsle(s.side)).items;
    const clash = find(result.clashes, (c) => includes(drawn, c.to)) ?? result.clashes[0];
    if (!clash && result.lost.length === 0) {
      state.busy = false;
      return void finish(fill(labels.ruleGood, { why: card.why }), null, null, 3);
    }
    const ids = clash ? [clash.to] : [];
    const flash = { a: berthIsle(s.side) === "a" ? ids : [], b: berthIsle(s.side) === "b" ? ids : [], tone: "bad" as const };
    const text = failText(s, card, result.lost, clash);
    if (s.explore) {
      state.flash = flash;
      toast(`${text} ${labels.exploreNote}`, "info");
    } else mistake(text, flash, null);
    await tween.wait(2.2);
    if (state.done) return;
    Object.assign(state, { busy: false, flash: null, moor: { ...state.moor, [s.side]: {} }, lost: { ...state.lost, [s.side]: [] } });
    sync();
  };

  const claim = (s: RuleStep) => {
    if (s.impossible) return void finish(s.claimWhy ?? "", null, null, 3);
    mistake(fill(labels.claimRuleWrong, sideVars(labels, spec, s.side)), null, null);
  };

  const guard = <T extends unknown[]>(fn: (s: RuleStep, ...args: T) => unknown) => (...args: T) => {
    const s = flow.step();
    if (!idle() || s.kind !== "rule") return;
    void fn(s, ...args);
  };

  return { choose: guard(choose), claim: guard(claim) };
}

export type Ruling = ReturnType<typeof createRuling>;

