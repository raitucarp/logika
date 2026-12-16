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
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  emit: (e: GameEvent) => void;
  refresh: () => void;
  alive: () => boolean;
}

/** Toasts, the HUD, Mbah Sumi's patience, the auction bell, and how a level ends. */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit } = d;
  const { palette } = stage;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const sync = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    d.refresh();
  };
  const idle = () => !state.busy && !state.done;
  const at = (s: Slip, y = 1.2) => scene.world(worldOf(s, y));

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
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
    state.done = true;
    sync();
    await tween.wait(1.3);
    if (!d.alive()) return;
    const t = state.tally;
    const note = fill(labels.winNote, { moves: t.moves, par: spec.par, ink: t.ink, need: spec.ink, mistakes: t.mistakes, checks: t.checks, free: spec.checks });
    emit({ type: "win", stars: starsFor(spec, t), note });
  };

  /** After every counted action: the bell, then the win. */
  const settle = () => {
    sync();
    if (state.done) return;
    if (solved(spec, state.board)) return void win();
    if (state.tally.moves > spec.limit) return void lose(labels.loseBell);
    if (state.tally.moves >= spec.limit - 10 && !state.bellWarned) {
      state.bellWarned = true;
      toast(fill(labels.bellSoon, { left: spec.limit - state.tally.moves }), "info");
    }
  };

  return { toast, sync, idle, lose, mistake, celebrate, settle, at };
}

export type Flow = ReturnType<typeof createFlow>;
