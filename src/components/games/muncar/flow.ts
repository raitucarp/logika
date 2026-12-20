import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { solved } from "./board";
import { starsFor } from "./checks";
import { worldOf } from "./geometry";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Slip, Specification } from "./types";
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

/** Toasts, the HUD, Mbah Sumi's patience, the auction bell, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const synchronize = () => {
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const at = (slip: Slip, y = 1.2) => scene.world(worldOf(slip, y));

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake: Mbah Sumi's patience drops, and the rule says why. */
  const mistake = (why: string, where: Slip | null) => {
    state.tally.mistakes += 1;
    state.trust = Math.max(0, state.trust - 1);
    shake(stage, 0.1, 0.3);
    if (where) floatText(stage, at(where), labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  const celebrate = (where: Slip) => burst(stage, at(where, 0.8), palette.gold, 24);

  const win = async () => {
    state.isDone = true;
    synchronize();
    await tween.wait(1.3);
    if (!alive()) return;
    const { tally } = state;
    const note = fill(labels.winNote, {
      moves: tally.moves,
      par: specification.targetMoves,
      ink: tally.ink,
      need: specification.ink,
      mistakes: tally.mistakes,
      checks: tally.checks,
      free: specification.checks,
    });
    emit({ type: "win", stars: starsFor(specification, tally), note });
  };

  /** After every counted action: the bell, then the win. */
  const settle = () => {
    synchronize();
    if (state.isDone) return;
    if (solved(specification, state.board)) return void win();
    if (state.tally.moves > specification.limit) return void lose(labels.loseBell);
    if (state.tally.moves >= specification.limit - 10 && !state.isBellWarned) {
      state.isBellWarned = true;
      toast(fill(labels.bellSoon, { left: specification.limit - state.tally.moves }), "info");
    }
  };

  return { toast, synchronize, idle, lose, mistake, celebrate, settle, at };
}

export type Flow = ReturnType<typeof createFlow>;
