import { filter, find, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import { chuteEnds } from "./chutes";
import type { Flow } from "./flow";
import { feasible, hasChute, judgeRun, outOf, toggleChute, type Chute } from "./rules";
import { fill, listOf } from "./text";
import { runText } from "./verdict";
import type { BuildRound } from "./types";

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
    return find(order, (x) => outOf(state.layout, x).length === 0) ?? null;
  };

  const lay = (chute: Chute) => {
    const buildRound = card();
    if (!buildRound) return;
    const isAdding = !hasChute(state.layout, chute);
    Object.assign(state, { layout: toggleChute(state.layout, chute), steps: state.steps + 1 });
    const outs = outOf(state.layout, chute[0]);
    const text = match({ isAdding, hasTwo: outs.length > 1 })
      .with({ isAdding: true, hasTwo: true }, () => fill(labels.laidTwo, { x: chute[0], list: listOf(labels, outs) }))
      .with({ isAdding: true }, () => fill(labels.laid, { x: chute[0], y: chute[1] }))
      .otherwise(() => fill(labels.lifted, { x: chute[0], y: chute[1] }));
    toast(text, isAdding && outs.length > 1 ? "bad" : "info");
    state.chosen = isAdding && outs.length === 1 ? nextBare(buildRound, chute[0]) : chute[0];
  };

  const pickBasket = (b: string) => {
    if (!idle() || !card()) return;
    scene.held.baskets[b]?.bump();
    if (!state.chosen) return toast(fill(labels.needSack, { y: b }), "info");
    lay([state.chosen, b]);
    changed();
  };

  const liftChute = (key: string) => {
    if (!idle()) return;
    const chute = find(state.layout, (chuteSpec) => JSON.stringify(chuteSpec) === key);
    if (!chute) return;
    lay(chute);
    state.chosen = null;
    changed();
  };

  /** Lifts every chute of the chosen sack. */
  const clearSack = () => {
    const { chosen } = state;
    if (!idle() || !chosen) return;
    const mine = filter(state.layout, ([x]) => x === chosen);
    Object.assign(state, { layout: filter(state.layout, ([x]) => x !== chosen), steps: state.steps + mine.length });
    toast(fill(labels.cleared, { x: chosen }), "info");
    changed();
  };

  /** Every sack with one chute slides down it into its bakul. */
  const pour = async (buildRound: BuildRound) => {
    const { bins, baskets } = scene.held;
    const single = filter(state.layout, ([s]) => outOf(state.layout, s).length === 1);
    await Promise.all(
      map(single, ([s, b]) => {
        const bin = bins[s]?.group.position;
        const position = baskets[b]?.group.position;
        if (!bin || !position) return Promise.resolve();
        const { from, to } = chuteEnds(bin.x, position.x, scene.plan.mill);
        return scene.fly([bin.clone().setY(scene.plan.mill.loft + 0.5), from.clone().setY(from.y + 0.1), to.clone().setY(to.y + 0.1), position.clone().setY(0.2)], 1.1);
      })
    );
    uniq(map(single, 1)).forEach((b) => {
      const n = filter(single, (chute) => chute[1] === b).length;
      const mound = baskets[b]?.mound;
      if (mound) void tween.to(mound.scale, { y: Math.min(1, 0.45 + 0.25 * n) }, 0.4);
    });
    return buildRound;
  };

  const run = async () => {
    const buildRound = card();
    if (!buildRound || !idle()) return;
    const runVerdict = judgeRun(buildRound, state.layout);
    Object.assign(state, { isBusy: true, chosen: null });
    scene.scenery.setSpeed(3.5);
    changed();
    const isJam = runVerdict.kind === "none" || runVerdict.kind === "split";
    if (isJam) {
      const bad = runVerdict.kind === "none" ? runVerdict.sacks : [runVerdict.sack];
      bad.forEach((s) => {
        const bin = scene.held.bins[s];
        bin?.bump();
        if (bin) floatText(stage, above(bin.group, 2.2), labels.floatJam, stage.palette.soga);
      });
      await tween.wait(0.7);
    } else await pour(buildRound);
    if (!alive()) return;
    scene.scenery.setSpeed(0.6);
    if (runVerdict.kind === "ok") return finishRound(buildRound.done);
    state.isBusy = false;
    penalize(runText(labels, buildRound, runVerdict));
    await tween.wait(0.6);
    if (alive() && !state.isBusy) scene.emptyBaskets();
  };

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
