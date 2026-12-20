import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { overParent, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, parentOf, stepStart, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Specification, Step } from "./types";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Steps one after another, the patience that mistakes cost, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const step = (): Step => specification.steps[state.step] ?? specification.steps[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const synchronize = () => {
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  /** A point on the frame (turn, height in pitch units) in world space, for effects. */
  const at = (turn: number | null) => scene.world(scene.spot(turn));
  const floatAt = (turn: number | null, text: string, color: string) =>
    floatText(stage, at(turn).setY(at(turn).y + 0.4), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const openStep = (index: number) => {
    const step = specification.steps[index];
    Object.assign(state, { step: index, ...stepStart(step) });
    scene.showStep(index);
    synchronize();
    toast(introText(labels, step), "info");
  };

  /** One more turn of the peg (heard, struck or tested). */
  const spend = () => {
    const countTurn = (turn: number, index: number) => (index === state.step ? turn + 1 : turn);
    state.turns = state.turns.map(countTurn);
  };

  /** A mistake: Bapa Lodo's patience drops, and the concept says why. */
  const mistake = (why: string, turn: number | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: Math.max(0, state.patience - 1) });
    shake(stage, 0.1, 0.3);
    floatAt(turn, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.patience <= 0) void lose(fill(labels.loseNote, { why }));
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const createPar = (step: Step) => parentOf(step) ?? 0;
    const pars = specification.steps.map(createPar);
    const over = overParent(state.turns, pars, specification.slack ?? 0);
    emit({
      type: "win",
      stars: starsFor(state.mistakes + over),
      note: fill(labels.winNote, { mistakes: state.mistakes, over }),
    });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string, turn: number | null, pause = 2.6) => {
    Object.assign(state, { isBusy: true });
    burst(stage, at(turn), palette.gold, 26);
    toast(text, "good");
    synchronize();
    const hasMore = state.step + 1 < specification.steps.length;
    await tween.wait(hasMore ? pause : 1.4);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (turn: number | null, text: string | null, float = labels.floatGood) => {
    floatAt(turn, float, palette.sage);
    if (text) toast(text, "good");
    synchronize();
  };

  return { step, toast, synchronize, idle, openStep, spend, mistake, finish, good, lose };
}

export type Flow = ReturnType<typeof createFlow>;
