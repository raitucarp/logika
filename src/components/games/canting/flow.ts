import * as THREE from "three";
import { compact, map, some } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, HudItem, IsoStage, Tweener } from "../engine";
import { dotsOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { clothOf, keyOf, type SessionState } from "./state";
import { fill, whoOf } from "./text";
import { syncScene } from "./view";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly scene: () => Scene;
  /** Rebuild the workshop for the step now in play. */
  readonly rebuild: () => void;
  readonly alive: () => boolean;
}

/**
 * The level as a row of steps (paint, inspect, cut, image, ask). The flow
 * owns wax, lifts, mistakes, the HUD and how the level ends; each step only
 * plays its own part.
 */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, state, emit, rebuild, alive } = deps;
  const { palette } = stage;
  const isPaints = some(spec.steps, { kind: "paint" });
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });

  /** Columns holding their one dot, while painting. */
  const columns = (): HudItem | null => {
    if (spec.steps[state.step].kind !== "paint") return null;
    const cols = clothOf(spec, state.step).cols;
    const done = cols.filter((col) => (state.dots[col] ?? []).length === 1).length;
    return { label: labels.hudColumns, value: `${done}/${cols.length}`, tone: done === cols.length ? "good" : "default" };
  };

  const hudItems = (): HudItem[] =>
    compact([
      isPaints ? { label: labels.hudWax, value: `${state.wax}/${spec.wax}`, tone: state.wax <= 1 ? "warn" : "default" } : null,
      isPaints ? { label: labels.hudLifts, value: `${state.lifts}/${spec.lifts}`, tone: state.lifts === 0 ? "warn" : "default" } : null,
      { label: labels.hudChances, value: `${spec.chances - state.mistakes}/${spec.chances}`, tone: spec.chances - state.mistakes <= 1 ? "bad" : "default" },
      { label: labels.hudStep, value: `${state.step + 1}/${spec.steps.length}` },
      columns(),
    ] satisfies (HudItem | null)[]);

  /** Re-send the HUD and bring the workshop in step after any change. */
  const changed = (shouldAnimate = true) => {
    emit({ type: "hud", items: hudItems() });
    syncScene(deps.scene(), spec, labels, state, shouldAnimate);
  };

  /** Middle of the main cloth (for bursts and floating words). */
  const clothCentre = () => {
    const build = deps.scene().builds[0];
    const cloth = clothOf(spec, state.step);
    return build.group.localToWorld(new THREE.Vector3(cloth.cols.length / 2, cloth.rows.length * 0.6, 0.3));
  };

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    void tween.wait(1.1).then(() => alive() && emit({ type: "lose", reason }));
  };

  /** A mistake explained by the concept: costs a chance (the level is lost when none remain). */
  const penalize = (why: string) => {
    state.mistakes += 1;
    shake(stage, 0.1, 0.3);
    floatText(stage, clothCentre(), labels.floatBad, palette.soga);
    toast(why, "bad");
    changed();
    if (state.mistakes >= spec.chances) lose(fill(labels.loseChances, { why }));
  };

  /** Fresh state for a step that hangs a new cloth (dots of the pattern or of Babah Liong's cloth). */
  const enter = () => {
    const step = spec.steps[state.step];
    const isFresh = step.kind === "paint" || step.kind === "inspect";
    const cloth = clothOf(spec, state.step);
    Object.assign(state, { marked: [], found: [], hover: null, isBusy: false, cursor: { c: 0, r: 0 } });
    if (isFresh) Object.assign(state, { dots: dotsOf(cloth.cols, cloth.dots), fixed: map(cloth.dots ?? [], ([x, y]) => keyOf(x, y)), cut: [], isDyed: false });
    toast(fill(labels.introFormat, { who: whoOf(labels, step.who), intro: step.intro }), "info");
  };

  const win = () => {
    state.isDone = true;
    const faults = state.liftsUsed + 2 * state.mistakes;
    emit({ type: "win", stars: starsFor(faults, spec.stars), note: fill(labels.winNote, { lifts: state.liftsUsed, mistakes: state.mistakes }) });
  };

  /** The step is complete: a burst, a pause, then the next step on a fresh workshop, or the win. */
  const finish = (text: string) => {
    if (state.isDone) return;
    state.isBusy = true;
    burst(stage, clothCentre(), palette.gold, 26);
    floatText(stage, clothCentre(), labels.floatGood, palette.sage);
    toast(text, "good");
    changed();
    void tween.wait(1.6).then(() => {
      if (!alive() || state.isDone) return;
      if (state.step + 1 >= spec.steps.length) return win();
      state.step += 1;
      enter();
      rebuild();
      changed(false);
    });
  };

  return { toast, changed, penalize, lose, finish, enter, hudItems };
}

export type Flow = ReturnType<typeof createFlow>;
