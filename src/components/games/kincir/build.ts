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
export function createBuild(f: Flow) {
  const { labels, scene, state, toast, changed } = f;
  const card = () => {
    const r = f.round();
    return r.kind === "build" ? r : null;
  };

  const pickSack = (s: string) => {
    if (!f.idle() || !card()) return;
    state.chosen = s;
    scene.held.bins[s]?.bump();
    toast(fill(labels.chose, { x: s, list: listOf(labels, outOf(state.layout, s)) }), "info");
    changed();
  };

  /** The next sack (after `s`, wrapping) still without a chute. */
  const nextBare = (r: BuildRound, s: string) => {
    const i = r.sacks.indexOf(s);
    const order = [...r.sacks.slice(i + 1), ...r.sacks.slice(0, i)];
    return find(order, (x) => outOf(state.layout, x).length === 0) ?? null;
  };

  const lay = (c: Chute) => {
    const r = card();
    if (!r) return;
    const adding = !hasChute(state.layout, c);
    Object.assign(state, { layout: toggleChute(state.layout, c), steps: state.steps + 1 });
    const outs = outOf(state.layout, c[0]);
    const text = match({ adding, two: outs.length > 1 })
      .with({ adding: true, two: true }, () => fill(labels.laidTwo, { x: c[0], list: listOf(labels, outs) }))
      .with({ adding: true }, () => fill(labels.laid, { x: c[0], y: c[1] }))
      .otherwise(() => fill(labels.lifted, { x: c[0], y: c[1] }));
    toast(text, adding && outs.length > 1 ? "bad" : "info");
    state.chosen = adding && outs.length === 1 ? nextBare(r, c[0]) : c[0];
  };

  const pickBasket = (b: string) => {
    if (!f.idle() || !card()) return;
    scene.held.baskets[b]?.bump();
    if (!state.chosen) return toast(fill(labels.needSack, { y: b }), "info");
    lay([state.chosen, b]);
    changed();
  };

  const liftChute = (key: string) => {
    if (!f.idle()) return;
    const c = find(state.layout, (x) => JSON.stringify(x) === key);
    if (!c) return;
    lay(c);
    state.chosen = null;
    changed();
  };

  /** Lifts every chute of the chosen sack. */
  const clearSack = () => {
    const s = state.chosen;
    if (!f.idle() || !s) return;
    const mine = filter(state.layout, ([x]) => x === s);
    Object.assign(state, { layout: filter(state.layout, ([x]) => x !== s), steps: state.steps + mine.length });
    toast(fill(labels.cleared, { x: s }), "info");
    changed();
  };

  /** Every sack with one chute slides down it into its bakul. */
  const pour = async (r: BuildRound) => {
    const { bins, baskets } = scene.held;
    const single = filter(state.layout, ([s]) => outOf(state.layout, s).length === 1);
    await Promise.all(
      map(single, ([s, b]) => {
        const bin = bins[s]?.group.position;
        const bk = baskets[b]?.group.position;
        if (!bin || !bk) return Promise.resolve();
        const { from, to } = chuteEnds(bin.x, bk.x, scene.plan.mill);
        return scene.fly([bin.clone().setY(scene.plan.mill.loft + 0.5), from.clone().setY(from.y + 0.1), to.clone().setY(to.y + 0.1), bk.clone().setY(0.2)], 1.1);
      })
    );
    uniq(map(single, 1)).forEach((b) => {
      const n = filter(single, (c) => c[1] === b).length;
      const mound = baskets[b]?.mound;
      if (mound) void f.tween.to(mound.scale, { y: Math.min(1, 0.45 + 0.25 * n) }, 0.4);
    });
    return r;
  };

  const run = async () => {
    const r = card();
    if (!r || !f.idle()) return;
    const v = judgeRun(r, state.layout);
    Object.assign(state, { busy: true, chosen: null });
    scene.scenery.setSpeed(3.5);
    changed();
    const jam = v.kind === "none" || v.kind === "split";
    if (jam) {
      const bad = v.kind === "none" ? v.sacks : [v.sack];
      bad.forEach((s) => {
        const bin = scene.held.bins[s];
        bin?.bump();
        if (bin) floatText(f.stage, f.above(bin.group, 2.2), labels.floatJam, f.stage.palette.soga);
      });
      await f.tween.wait(0.7);
    } else await pour(r);
    if (!f.alive()) return;
    scene.scenery.setSpeed(0.6);
    if (v.kind === "ok") return f.finishRound(r.done);
    state.busy = false;
    f.penalize(runText(labels, r, v));
    await f.tween.wait(0.6);
    if (f.alive() && !state.busy) scene.emptyBaskets();
  };

  const refuse = () => {
    const r = card();
    if (!r || !f.idle()) return;
    if (!feasible(r)) return f.finishRound(r.done);
    f.penalize(`${labels.refuseWrong} ${r.hint}`);
  };

  const letGo = () => {
    state.chosen = null;
    changed();
  };

  return { pickSack, pickBasket, liftChute, clearSack, run, refuse, letGo };
}

export type Build = ReturnType<typeof createBuild>;
