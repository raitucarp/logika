import { shake } from "../engine";
import type { GameEvent, HudItem, IsoStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import type { Ctx, Phase, SessionState, Target } from "./state";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  emit: (e: GameEvent) => void;
  alive: () => boolean;
}

/**
 * The level as a row of phases (grow, sprout or prune; then the lantern
 * tasks; then the climb). The flow owns the blessings, faults, HUD and panel
 * refresh, and how the level ends; each phase only plays its own part.
 */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit } = d;
  const run = { phases: [] as Phase[] };
  const phase = () => run.phases[state.step];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });

  const hudItems = (): HudItem[] => [
    { label: labels.hudBless, value: `${state.blessings}/${spec.blessings}`, tone: state.blessings <= 1 ? "bad" : "default" },
    ...(phase()?.hud() ?? []),
    ...(state.waste > 0 ? [{ label: labels.hudWaste, value: String(state.waste), tone: "warn" as const }] : []),
  ];

  const ringFor = (t: Target | null) => {
    const r = t && !state.done ? phase()?.ring(t) : null;
    scene.markAt(r?.at ?? null, r?.size ?? 1);
    scene.panel.highlight(t?.button ?? null);
  };

  const changed = () => {
    emit({ type: "hud", items: hudItems() });
    const p = phase();
    if (!p) return;
    scene.panel.show(p.panel());
    p.sync();
    ringFor(state.hover);
  };

  const lose = (reason: string) => {
    if (state.done) return;
    Object.assign(state, { done: true, busy: true });
    changed();
    void tween.wait(1.1).then(() => d.alive() && emit({ type: "lose", reason }));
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
    state.done = true;
    const faults = state.mistakes + state.waste;
    const stars = starsFor(faults, spec.stars);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, waste: state.waste }) });
  };

  /** The phase is complete: a short pause, then the next phase or the win. */
  const finish = () => {
    if (state.done) return;
    state.busy = true;
    changed();
    void tween.wait(1.3).then(() => {
      if (!d.alive() || state.done) return;
      state.busy = false;
      if (state.step + 1 >= run.phases.length) return win();
      state.step += 1;
      phase().enter();
      changed();
    });
  };

  const ctx: Ctx = { stage, tween, spec, labels, scene, state, emit, toast, penalize, waste, changed, finish, lose, alive: d.alive };

  /** Opens the phase in play: fresh, or resumed after the alaman was rebuilt. */
  const start = (phases: Phase[], fresh: boolean) => {
    run.phases = phases;
    if (fresh) phase()?.enter();
    else phase()?.resume();
    changed();
  };

  return { ctx, start, phase, changed, ringFor, toast };
}

export type Flow = ReturnType<typeof createFlow>;
