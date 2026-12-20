import * as THREE from "three";
import { compact, map, some } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { HudItem } from "../engine";
import { starsFor } from "./rules";
import { dotsOf } from "./dots";
import { clothOf, keyOf } from "./state";
import { fill, whoOf } from "./text";
import { synchronizeScene } from "./view";
import type { PairSpecification } from "./types";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-dependencies";

const readKey = ([x, y]: PairSpecification) => keyOf(x, y);

/**
 * The level as a row of steps (paint, inspect, cut, image, ask). The flow
 * owns wax, lifts, mistakes, the HUD and how the level ends; each step only
 * plays its own part.
 */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, state, emit, rebuild, alive } = dependencies;
  const { palette } = stage;
  const isPaints = some(specification.steps, { kind: "paint" });
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });

  /** Columns holding their one dot, while painting. */
  const columns = (): HudItem | null => {
    if (specification.steps[state.step].kind !== "paint") return null;
    const columns = clothOf(specification, state.step).columns;
    const isLengthOfOne = (column: string) => (state.dots[column] ?? []).length === 1;
    const done = columns.filter(isLengthOfOne).length;
    return {
      label: labels.hudColumns,
      value: `${done}/${columns.length}`,
      tone: done === columns.length ? "good" : "default",
    };
  };

  const hudItems = (): HudItem[] =>
    compact([
      isPaints
        ? {
            label: labels.hudWax,
            value: `${state.wax}/${specification.wax}`,
            tone: state.wax <= 1 ? "warn" : "default",
          }
        : null,
      isPaints
        ? {
            label: labels.hudLifts,
            value: `${state.lifts}/${specification.lifts}`,
            tone: state.lifts === 0 ? "warn" : "default",
          }
        : null,
      {
        label: labels.hudChances,
        value: `${specification.chances - state.mistakes}/${specification.chances}`,
        tone: specification.chances - state.mistakes <= 1 ? "bad" : "default",
      },
      { label: labels.hudStep, value: `${state.step + 1}/${specification.steps.length}` },
      columns(),
    ] satisfies (HudItem | null)[]);

  /** Re-send the HUD and bring the workshop in step after any change. */
  const changed = (shouldAnimate = true) => {
    emit({ type: "hud", items: hudItems() });
    synchronizeScene(dependencies.scene(), specification, labels, state, shouldAnimate);
  };

  /** Middle of the main cloth (for bursts and floating words). */
  const clothCentre = () => {
    const build = dependencies.scene().builds[0];
    const cloth = clothOf(specification, state.step);
    return build.group.localToWorld(new THREE.Vector3(cloth.columns.length / 2, cloth.rows.length * 0.6, 0.3));
  };

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    const reportLoss = () => alive() && emit({ type: "lose", reason });
    void tween.wait(1.1).then(reportLoss);
  };

  /** A mistake explained by the concept: costs a chance (the level is lost when none remain). */
  const penalize = (why: string) => {
    state.mistakes += 1;
    shake(stage, 0.1, 0.3);
    floatText(stage, clothCentre(), labels.floatBad, palette.soga);
    toast(why, "bad");
    changed();
    if (state.mistakes >= specification.chances) lose(fill(labels.loseChances, { why }));
  };

  /** Fresh state for a step that hangs a new cloth (dots of the pattern or of Babah Liong's cloth). */
  const enter = () => {
    const step = specification.steps[state.step];
    const isFresh = step.kind === "paint" || step.kind === "inspect";
    const cloth = clothOf(specification, state.step);
    Object.assign(state, { marked: [], found: [], hover: null, isBusy: false, cursor: { column: 0, row: 0 } });
    if (isFresh)
      Object.assign(state, {
        dots: dotsOf(cloth.columns, cloth.dots),
        fixed: map(cloth.dots ?? [], readKey),
        cut: [],
        isDyed: false,
      });
    toast(fill(labels.introFormat, { who: whoOf(labels, step.who), intro: step.intro }), "info");
  };

  const win = () => {
    state.isDone = true;
    const faults = state.liftsUsed + 2 * state.mistakes;
    emit({
      type: "win",
      stars: starsFor(faults, specification.stars),
      note: fill(labels.winNote, { lifts: state.liftsUsed, mistakes: state.mistakes }),
    });
  };

  /** The step is complete: a burst, a pause, then the next step on a fresh workshop, or the win. */
  const finish = (text: string) => {
    if (state.isDone) return;
    state.isBusy = true;
    burst(stage, clothCentre(), palette.gold, 26);
    floatText(stage, clothCentre(), labels.floatGood, palette.sage);
    toast(text, "good");
    changed();
    const advanceStep = () => {
      if (!alive() || state.isDone) return;
      if (state.step + 1 >= specification.steps.length) return win();
      state.step += 1;
      enter();
      rebuild();
      changed(false);
    };
    void tween.wait(1.6).then(advanceStep);
  };

  return { toast, changed, penalize, lose, finish, enter, hudItems };
}

export type Flow = ReturnType<typeof createFlow>;
