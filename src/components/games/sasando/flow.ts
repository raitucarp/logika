import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { overPar, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, parOf, stepStart, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Spec, Step } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Steps one after another, the patience that mistakes cost, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const step = (): Step => spec.steps[state.step] ?? spec.steps[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const sync = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  /** A point on the frame (turn, height in pitch units) in world space, for effects. */
  const at = (turn: number | null) => scene.world(scene.spot(turn));
  const floatAt = (turn: number | null, text: string, color: string) => floatText(stage, at(turn).setY(at(turn).y + 0.4), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const openStep = (index: number) => {
    const step = spec.steps[index];
    Object.assign(state, { step: index, ...stepStart(step) });
    scene.showStep(index);
    sync();
    toast(introText(labels, step), "info");
  };

  /** One more turn of the peg (heard, struck or tested). */
  const spend = () => {
    state.turns = state.turns.map((turn, index) => (index === state.step ? turn + 1 : turn));
  };

  /** A mistake: Bapa Lodo's patience drops, and the concept says why. */
  const mistake = (why: string, turn: number | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: Math.max(0, state.patience - 1) });
    shake(stage, 0.1, 0.3);
    floatAt(turn, labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.patience <= 0) void lose(fill(labels.loseNote, { why }));
  };

  const win = () => {
    state.isDone = true;
    sync();
    const pars = spec.steps.map((step) => parOf(step) ?? 0);
    const over = overPar(state.turns, pars, spec.slack ?? 0);
    emit({ type: "win", stars: starsFor(state.mistakes + over), note: fill(labels.winNote, { mistakes: state.mistakes, over }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string, turn: number | null, pause = 2.6) => {
    Object.assign(state, { isBusy: true });
    burst(stage, at(turn), palette.gold, 26);
    toast(text, "good");
    sync();
    const hasMore = state.step + 1 < spec.steps.length;
    await tween.wait(hasMore ? pause : 1.4);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (turn: number | null, text: string | null, float = labels.floatGood) => {
    floatAt(turn, float, palette.sage);
    if (text) toast(text, "good");
    sync();
  };

  return { step, toast, sync, idle, openStep, spend, mistake, finish, good, lose };
}

export type Flow = ReturnType<typeof createFlow>;
