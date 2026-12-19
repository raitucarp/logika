import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { solved } from "./board";
import { starsFor } from "./checks";
import { worldOf } from "./geo";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Slip, Spec } from "./types";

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

/** Toasts, the HUD, Mbah Sumi's patience, the auction bell, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const sync = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const at = (slip: Slip, y = 1.2) => scene.world(worldOf(slip, y));

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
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
    sync();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  const celebrate = (where: Slip) => burst(stage, at(where, 0.8), palette.gold, 24);

  const win = async () => {
    state.isDone = true;
    sync();
    await tween.wait(1.3);
    if (!alive()) return;
    const { tally } = state;
    const note = fill(labels.winNote, { moves: tally.moves, par: spec.par, ink: tally.ink, need: spec.ink, mistakes: tally.mistakes, checks: tally.checks, free: spec.checks });
    emit({ type: "win", stars: starsFor(spec, tally), note });
  };

  /** After every counted action: the bell, then the win. */
  const settle = () => {
    sync();
    if (state.isDone) return;
    if (solved(spec, state.board)) return void win();
    if (state.tally.moves > spec.limit) return void lose(labels.loseBell);
    if (state.tally.moves >= spec.limit - 10 && !state.isBellWarned) {
      state.isBellWarned = true;
      toast(fill(labels.bellSoon, { left: spec.limit - state.tally.moves }), "info");
    }
  };

  return { toast, sync, idle, lose, mistake, celebrate, settle, at };
}

export type Flow = ReturnType<typeof createFlow>;
