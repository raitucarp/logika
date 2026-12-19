import { shake } from "../engine";
import type { GameEvent, HudItem, IsoStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import type { Ctx, Phase, SessionState, Target } from "./state";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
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
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, alive } = deps;
  const run: FlowRun = { phases: [] };
  const phase = () => run.phases[state.step];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });

  const hudItems = (): HudItem[] => [
    { label: labels.hudBless, value: `${state.blessings}/${spec.blessings}`, tone: state.blessings <= 1 ? "bad" : "default" },
    ...(phase()?.hud() ?? []),
    ...(state.waste > 0 ? [{ label: labels.hudWaste, value: String(state.waste), tone: "warn" as const }] : []),
  ];

  const ringFor = (target: Target | null) => {
    const r = target && !state.isDone ? phase()?.ring(target) : null;
    scene.markAt(r?.at ?? null, r?.size ?? 1);
    scene.panel.highlight(target?.button ?? null);
  };

  const changed = () => {
    emit({ type: "hud", items: hudItems() });
    const currentPhase = phase();
    if (!currentPhase) return;
    scene.panel.show(currentPhase.panel());
    currentPhase.sync();
    ringFor(state.hover);
  };

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    void tween.wait(1.1).then(() => alive() && emit({ type: "lose", reason }));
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
    const stars = starsFor(faults, spec.stars);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, waste: state.waste }) });
  };

  /** The phase is complete: a short pause, then the next phase or the win. */
  const finish = () => {
    if (state.isDone) return;
    state.isBusy = true;
    changed();
    void tween.wait(1.3).then(() => {
      if (!alive() || state.isDone) return;
      state.isBusy = false;
      if (state.step + 1 >= run.phases.length) return win();
      state.step += 1;
      phase().enter();
      changed();
    });
  };

  const context: Ctx = { stage, tween, spec, labels, scene, state, emit, toast, penalize, waste, changed, finish, lose, alive };

  /** Opens the phase in play: fresh, or resumed after the alaman was rebuilt. */
  const start = (phases: Phase[], isFresh: boolean) => {
    run.phases = phases;
    if (isFresh) phase()?.enter();
    else phase()?.resume();
    changed();
  };

  return { ctx: context, start, phase, changed, ringFor, toast };
}

export type Flow = ReturnType<typeof createFlow>;
