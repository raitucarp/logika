import { shake } from "../engine";
import type { GameEvent, HudItem, IsometricStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import type { Context, Phase, SessionState, Target } from "./state";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}

interface FlowRun {
  phases: Phase[];
}

/**
 * The level as a row of phases (grow, sprout or prune; then the lantern
 * tasks; then the climb). The flow owns the blessings, faults, HUD and panel
 * refresh, and how the level ends; each phase only plays its own part.
 */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, alive } = dependencies;
  const run: FlowRun = { phases: [] };
  const phase = () => run.phases[state.step];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });

  const hudItems = (): HudItem[] => [
    {
      label: labels.hudBless,
      value: `${state.blessings}/${specification.blessings}`,
      tone: state.blessings <= 1 ? "bad" : "default",
    },
    ...(phase()?.hud() ?? []),
    ...(state.waste > 0 ? [{ label: labels.hudWaste, value: String(state.waste), tone: "warn" as const }] : []),
  ];

  const ringFor = (target: Target | null) => {
    const hoverRing = target && !state.isDone ? phase()?.ring(target) : null;
    scene.markAt(hoverRing?.at ?? null, hoverRing?.size ?? 1);
    scene.panel.highlight(target?.button ?? null);
  };

  const changed = () => {
    emit({ type: "hud", items: hudItems() });
    const currentPhase = phase();
    if (!currentPhase) return;
    scene.panel.show(currentPhase.panel());
    currentPhase.synchronize();
    ringFor(state.hover);
  };

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    const announceLoss = () => alive() && emit({ type: "lose", reason });
    void tween.wait(1.1).then(announceLoss);
  };

  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, blessings: state.blessings - 1 });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    changed();
    if (state.blessings <= 0) lose(fill(labels.loseBlessings, { why }));
  };

  const waste = (why: string) => {
    state.waste += 1;
    toast(why, "info");
    changed();
  };

  const win = () => {
    state.isDone = true;
    const faults = state.mistakes + state.waste;
    const stars = starsFor(faults, specification.stars);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, waste: state.waste }) });
  };

  /** The phase is complete: a short pause, then the next phase or the win. */
  const finish = () => {
    if (state.isDone) return;
    state.isBusy = true;
    changed();
    const enterNextPhase = () => {
      if (!alive() || state.isDone) return;
      state.isBusy = false;
      if (state.step + 1 >= run.phases.length) return win();
      state.step += 1;
      phase().enter();
      changed();
    };
    void tween.wait(1.3).then(enterNextPhase);
  };

  const context: Context = {
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    emit,
    toast,
    penalize,
    waste,
    changed,
    finish,
    lose,
    alive,
  };

  /** Opens the phase in play: fresh, or resumed after the alaman was rebuilt. */
  const start = (phases: Phase[], isFresh: boolean) => {
    run.phases = phases;
    if (isFresh) phase()?.enter();
    else phase()?.resume();
    changed();
  };

  return { context, start, phase, changed, ringFor, toast };
}

export type Flow = ReturnType<typeof createFlow>;
