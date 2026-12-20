import { filter, find } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { feasible } from "./rules";
import { hasChute, outOf, toggleChute, type Chute } from "./chute-rules";
import { fill, listOf } from "./text";
import type { BuildRound, ChuteSpecification } from "./types";
import { createWaterRun } from "./water-run";

/**
 * Order cards: choose a bin, click a bakul to lay (or lift) a chute, run the
 * wheel, or refuse a card no function can fulfil. A run with a sack that has
 * no chute or two chutes jams before any rice moves; otherwise every sack
 * slides down its chute and the card is checked basket by basket.
 */
export function createBuild(flow: Flow) {
  const { labels, scene, state, toast, changed, idle, tween, stage, above, finishRound, penalize, alive } = flow;
  const card = () => {
    const round = flow.round();
    return round.kind === "build" ? round : null;
  };

  const pickSack = (text: string) => {
    if (!idle() || !card()) return;
    state.chosen = text;
    scene.held.bins[text]?.bump();
    toast(fill(labels.chose, { x: text, list: listOf(labels, outOf(state.layout, text)) }), "info");
    changed();
  };

  /** The next sack (after `s`, wrapping) still without a chute. */
  const nextBare = ({ sacks }: BuildRound, text: string) => {
    const index = sacks.indexOf(text);
    const order = [...sacks.slice(index + 1), ...sacks.slice(0, index)];
    const isLengthOfZero = (x: string) => outOf(state.layout, x).length === 0;
    return find(order, isLengthOfZero) ?? null;
  };

  const lay = (chute: Chute) => {
    const buildRound = card();
    if (!buildRound) return;
    const isAdding = !hasChute(state.layout, chute);
    Object.assign(state, { layout: toggleChute(state.layout, chute), steps: state.steps + 1 });
    const outs = outOf(state.layout, chute[0]);
    const whenAddingAndTwo = () => fill(labels.laidTwo, { x: chute[0], list: listOf(labels, outs) });
    const whenAdding = () => fill(labels.laid, { x: chute[0], y: chute[1] });
    const otherwiseText = () => fill(labels.lifted, { x: chute[0], y: chute[1] });
    const text = match({ isAdding, hasTwo: outs.length > 1 })
      .with({ isAdding: true, hasTwo: true }, whenAddingAndTwo)
      .with({ isAdding: true }, whenAdding)
      .otherwise(otherwiseText);
    toast(text, isAdding && outs.length > 1 ? "bad" : "info");
    state.chosen = isAdding && outs.length === 1 ? nextBare(buildRound, chute[0]) : chute[0];
  };

  const pickBasket = (basket: string) => {
    if (!idle() || !card()) return;
    scene.held.baskets[basket]?.bump();
    if (!state.chosen) return toast(fill(labels.needSack, { y: basket }), "info");
    lay([state.chosen, basket]);
    changed();
  };

  const liftChute = (key: string) => {
    if (!idle()) return;
    const hasSameChute = (chuteSpecification: ChuteSpecification) => JSON.stringify(chuteSpecification) === key;
    const chute = find(state.layout, hasSameChute);
    if (!chute) return;
    lay(chute);
    state.chosen = null;
    changed();
  };

  /** Lifts every chute of the chosen sack. */
  const clearSack = () => {
    const { chosen } = state;
    if (!idle() || !chosen) return;
    const isFromChosenSack = ([x]: ChuteSpecification) => x === chosen;
    const mine = filter(state.layout, isFromChosenSack);
    const isNotChosen = ([x]: ChuteSpecification) => x !== chosen;
    Object.assign(state, { layout: filter(state.layout, isNotChosen), steps: state.steps + mine.length });
    toast(fill(labels.cleared, { x: chosen }), "info");
    changed();
  };
  const { run } = createWaterRun({
    scene,
    state,
    tween,
    card,
    idle,
    changed,
    stage,
    above,
    labels,
    alive,
    finishRound,
    penalize,
  });

  const refuse = () => {
    const buildRound = card();
    if (!buildRound || !idle()) return;
    if (!feasible(buildRound)) return finishRound(buildRound.done);
    penalize(`${labels.refuseWrong} ${buildRound.hint}`);
  };

  const letGo = () => {
    state.chosen = null;
    changed();
  };

  return { pickSack, pickBasket, liftChute, clearSack, run, refuse, letGo };
}

export type Build = ReturnType<typeof createBuild>;
