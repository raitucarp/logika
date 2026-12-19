import { clamp, filter, findIndex, map, some } from "lodash-es";
import { match } from "ts-pattern";
import { windowFor } from "./focus";
import { has } from "./marks";
import type { Post } from "./post";
import { eqQ, numQ, parseQ, showQ, type Q } from "./q";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { below, numSurd, showSurd, type Surd } from "./surd";
import { fill } from "./text";
import type { Labels, Spec, Step } from "./types";

/**
 * Keeps the lake in step with the session state: every post's nine marks
 * (wet, dry, asked, lit, hovered), its water column and tag, the mud band,
 * the flood rope and the stains, the plaques' looks and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { layer, showStep } = scene;
  const { goodMark, badMark, waterUp, waterDown, waterTag, ropeTag } = labels;
  const { steps, grid } = spec;
  const step = ({ step }: SessionState): Step => steps[step] ?? steps[0];

  /** The mark Om Ilyas points at on this post, if any. */
  const askOn = (step: Step, post: string): Q | null =>
    match(step)
      .with({ kind: "higher" }, ({ basin, ask }) => (basin === post ? parseQ(ask) : null))
      .with({ kind: "sum" }, ({ c, ask }) => (c === post ? parseQ(ask) : null))
      .otherwise(() => null);

  const syncPost = (post: Post, state: SessionState) => {
    const { id, setMark, setAsk, setWater, setMud, setRope, setStains } = post;
    const { plan } = layer;
    if (!plan) return;
    const currentStep = step(state);
    const win = windowFor(spec, state, id);
    const [lo, hi] = [numQ(win[0]), numQ(win[win.length - 1])];
    const yOf = (v: number) => plan.markY(0) + ((v - lo) / (hi - lo)) * (win.length - 1) * plan.g;
    const fit = (v: number) => clamp(yOf(v), 0.16, plan.yTop + 0.3);
    const sketch = currentStep.kind === "judge" && currentStep.basin === id ? currentStep.show : null;
    const level = state.levels[id];
    const ask = askOn(currentStep, id);
    win.forEach((rational, index) => {
      const isWet = sketch ? has(sketch, rational) : below(rational, level);
      const lit = state.flash && some(state.flash.marks, (candidateRational) => eqQ(candidateRational, rational)) ? state.flash.tone : null;
      const isAsked = ask !== null && eqQ(ask, rational);
      const isHot = state.hover?.mark?.post === id && state.hover.mark.i === index && !state.isDone;
      const text = `${showQ(rational)}${match(lit)
        .with("good", () => goodMark)
        .with("bad", () => badMark)
        .otherwise(() => "")}`;
      setMark(index, text, lit ?? match(isAsked)
        .when(() => isAsked, () => "ask" as const)
        .when(() => isHot, () => "hot" as const)
        .when(() => isWet, () => "wet" as const)
        .otherwise(() => "dry" as const), isWet);
    });
    const askAt = ask === null ? -1 : findIndex(win, (rational) => eqQ(rational, ask));
    setAsk(askAt >= 0 ? askAt : null);
    const v = numSurd(level);
    const tag = fill(match(v)
      .when(() => v > hi, () => waterUp)
      .when(() => v < lo, () => waterDown)
      .otherwise(() => waterTag), { v: showSurd(level) });
    setWater(sketch ? null : fit(v), tag);
    setMud(lo >= 0 ? null : fit(0));
    const hasRope = currentStep.kind === "rope" && currentStep.basin === id;
    setRope(hasRope && state.rope ? fit(numSurd(state.rope)) : null, state.rope ? fill(ropeTag, { v: showSurd(state.rope) }) : null);
    const seen = hasRope ? filter(state.stains, (surd: Surd) => numSurd(surd) >= lo && numSurd(surd) <= hi) : [];
    setStains(map(seen, (surd) => fit(numSurd(surd))));
  };

  const syncMarkers = (state: SessionState) => {
    const target = state.isDone ? null : state.hover;
    const currentStep = step(state);
    const plaques = layer.plaques?.plaques ?? [];
    const position = target?.plaque ? plaques.find(({ id }) => id === target.plaque)?.group.position ?? null : null;
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, 0.05, position.z);
    plaques.forEach((plaque) => {
      const isUsed = match(plaque.id)
        .with("zoom:in", () => state.zoom >= grid.length - 1)
        .with("zoom:out", () => state.zoom <= 0)
        .otherwise((id) => currentStep.kind === "compare" && state.phase === "witness" && id.startsWith("cmp"));
      plaque.setLook(match(isUsed)
        .when(() => isUsed, () => "used" as const)
        .when(() => target?.plaque === plaque.id, () => "hot" as const)
        .otherwise(() => "plain" as const));
    });
    layer.posts.forEach((post) => syncPost(post, state));
  };

  const sync = (state: SessionState) => {
    if (layer.step !== state.step) showStep(state.step);
    syncMarkers(state);
  };

  return { sync, syncMarkers };
}

export type View = ReturnType<typeof createView>;
