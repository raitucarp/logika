import { clamp, constant, filter, findIndex, map, some } from "lodash-es";
import { match } from "ts-pattern";
import { windowFor } from "./focus";
import { has } from "./marks-membership";
import type { Post } from "./post";
import { isEqualRational, rationalToNumber, parseRational, showRational, type Rational } from "./fractions";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { below, numberSurd, showSurd, type Surd } from "./surd";
import { fill } from "./text";
import type { Labels, Specification, Step, HigherStep, SumStep } from "./types";
import type { PlaqueLook } from "./plaques";

interface IsTargetedPlaqueInput {
  id: string;
}

interface Plaque {
  id: string;
  setLook: (look: PlaqueLook) => void;
}

const whenAsked = () => "ask" as const;
const whenHot = () => "hot" as const;
const whenWet = () => "wet" as const;
const otherwiseDry = () => "dry" as const;
const whenUsed = () => "used" as const;
const otherwisePlain = () => "plain" as const;

/**
 * Keeps the lake in step with the session state: every post's nine marks
 * (wet, dry, asked, lit, hovered), its water column and tag, the mud band,
 * the flood rope and the stains, the plaques' looks and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { layer, showStep } = scene;
  const { goodMark, badMark, waterUp, waterDown, waterTag, ropeTag } = labels;
  const { steps, grid } = specification;
  const step = ({ step }: SessionState): Step => steps[step] ?? steps[0];

  /** The mark Om Ilyas points at on this post, if any. */
  const askOn = (step: Step, post: string): Rational | null => {
    const whenHigher = ({ basin, ask }: HigherStep) => (basin === post ? parseRational(ask) : null);
    const whenSum = ({ canal, ask }: SumStep) => (canal === post ? parseRational(ask) : null);
    return match(step).with({ kind: "higher" }, whenHigher).with({ kind: "sum" }, whenSum).otherwise(constant(null));
  };

  const synchronizePost = (post: Post, state: SessionState) => {
    const { id, setMark, setAsk, setWater, setMud, setRope, setStains } = post;
    const { plan } = layer;
    if (!plan) return;
    const currentStep = step(state);
    const win = windowFor(specification, state, id);
    const [low, high] = [rationalToNumber(win[0]), rationalToNumber(win[win.length - 1])];
    const yOf = (height: number) =>
      plan.markY(0) + ((height - low) / (high - low)) * (win.length - 1) * plan.markSpacing;
    const fit = (height: number) => clamp(yOf(height), 0.16, plan.yTop + 0.3);
    const sketch = currentStep.kind === "judge" && currentStep.basin === id ? currentStep.show : null;
    const level = state.levels[id];
    const ask = askOn(currentStep, id);
    const synchronizeMark = (rational: Rational, index: number) => {
      const isWet = sketch ? has(sketch, rational) : below(rational, level);
      const isEqualRationalCandidate = (candidateRational: Rational) => isEqualRational(candidateRational, rational);
      const lit = state.flash && some(state.flash.marks, isEqualRationalCandidate) ? state.flash.tone : null;
      const isAsked = ask !== null && isEqualRational(ask, rational);
      const isHot = state.hover?.mark?.post === id && state.hover.mark.index === index && !state.isDone;
      const text = `${showRational(rational)}${match(lit)
        .with("good", constant(goodMark))
        .with("bad", constant(badMark))
        .otherwise(constant(""))}`;
      setMark(
        index,
        text,
        lit ??
          match(isAsked)
            .when(constant(isAsked), whenAsked)
            .when(constant(isHot), whenHot)
            .when(constant(isWet), whenWet)
            .otherwise(otherwiseDry),
        isWet
      );
    };
    win.forEach(synchronizeMark);
    const isAskedRational = (rational: Rational) => ask !== null && isEqualRational(rational, ask);
    const askAt = findIndex(win, isAskedRational);
    setAsk(askAt >= 0 ? askAt : null);
    const waterHeight = numberSurd(level);
    const tag = fill(
      match(waterHeight)
        .when(constant(waterHeight > high), constant(waterUp))
        .when(constant(waterHeight < low), constant(waterDown))
        .otherwise(constant(waterTag)),
      { v: showSurd(level) }
    );
    setWater(sketch ? null : fit(waterHeight), tag);
    setMud(low >= 0 ? null : fit(0));
    const hasRope = currentStep.kind === "rope" && currentStep.basin === id;
    setRope(
      hasRope && state.rope ? fit(numberSurd(state.rope)) : null,
      state.rope ? fill(ropeTag, { v: showSurd(state.rope) }) : null
    );
    const isStainInWindow = (surd: Surd) => numberSurd(surd) >= low && numberSurd(surd) <= high;
    const seen = hasRope ? filter(state.stains, isStainInWindow) : [];
    const placeStainInWindow = (surd: Surd) => fit(numberSurd(surd));
    setStains(map(seen, placeStainInWindow));
  };

  const synchronizeMarkers = (state: SessionState) => {
    const target = state.isDone ? null : state.hover;
    const currentStep = step(state);
    const plaques = layer.plaques?.plaques ?? [];
    const isTargetedPlaque = ({ id }: IsTargetedPlaqueInput) => id === target?.plaque;
    const position = target?.plaque ? (plaques.find(isTargetedPlaque)?.group.position ?? null) : null;
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, 0.05, position.z);
    const synchronizePlaqueLook = (plaque: Plaque) => {
      const otherwiseIsUsed = (id: string) =>
        currentStep.kind === "compare" && state.phase === "witness" && id.startsWith("cmp");
      const isUsed = match(plaque.id)
        .with("zoom:in", constant(state.zoom >= grid.length - 1))
        .with("zoom:out", constant(state.zoom <= 0))
        .otherwise(otherwiseIsUsed);
      const isPlaqueHovered = () => target?.plaque === plaque.id;
      plaque.setLook(
        match(isUsed).when(constant(isUsed), whenUsed).when(isPlaqueHovered, whenHot).otherwise(otherwisePlain)
      );
    };
    plaques.forEach(synchronizePlaqueLook);
    const synchronizePostForSynchronizeMarkers = (post: Post) => synchronizePost(post, state);
    layer.posts.forEach(synchronizePostForSynchronizeMarkers);
  };

  const synchronize = (state: SessionState) => {
    if (layer.step !== state.step) showStep(state.step);
    synchronizeMarkers(state);
  };

  return { synchronize, synchronizeMarkers };
}

export type View = ReturnType<typeof createView>;
