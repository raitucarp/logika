import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { BANKS, blemishOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, phaseOf, type SessionState } from "./state";
import { fill } from "./text";
import type { BankId, Labels, Spec } from "./types";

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

/** The route's stops one after another, the questions, the patience that faults cost, and how a level ends. */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit } = d;
  const { palette } = stage;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
    hud();
    d.refresh();
  };
  const idle = () => !state.busy && !state.done;
  const above = (bank: BankId, y = 1.6) => scene.world(scene.raftAt(bank).setY(y));
  const floatAt = (bank: BankId, text: string, color: string) => floatText(stage, above(bank), text, color);

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
  };

  const intro = () => {
    const general = state.core.plain ? labels.introPlain : labels.introRoute;
    toast(spec.say ? `${spec.say} ${general}` : general, "info");
  };

  const askNow = () => {
    const ask = spec.asks?.[state.ask];
    if (ask) toast(`${labels.introAsk} ${ask.q}`, "info");
  };

  /** A fault (a desync or a wrong answer): patience drops, and the concept says why. */
  const fault = (kind: "desync" | "wrong", why: string, bank: BankId | null) => {
    Object.assign(state, {
      desyncs: state.desyncs + (kind === "desync" ? 1 : 0),
      wrong: state.wrong + (kind === "wrong" ? 1 : 0),
      patience: Math.max(0, state.patience - 1),
      flash: { bank: bank ?? "both", tone: "bad" },
    });
    shake(stage, 0.1, 0.3);
    (bank ? [bank] : BANKS).forEach((b) => {
      scene.layer.rows?.[b].wobble();
      floatAt(b, labels.floatDesync, palette.soga);
    });
    toast(why, "bad");
    sync();
    if (state.patience <= 0) void lose(fill(labels.lose, { why }));
  };

  const win = () => {
    state.done = true;
    sync();
    const stars = starsFor(blemishOf({ faults: state.desyncs + state.wrong, moves: state.moves, par: spec.par, slack: spec.slack ?? 0 }));
    emit({ type: "win", stars, note: fill(labels.winNote, { desync: state.desyncs, wrong: state.wrong, moves: state.moves, par: spec.par }) });
  };

  const celebrate = () => BANKS.forEach((b) => burst(stage, above(b, 0.9), palette.gold, 22));

  /** The route has moved on to stop `next` (by a lever or a claim). */
  const reach = async (next: number, text: string) => {
    Object.assign(state, { stop: next, busy: true, flash: { bank: "both", tone: "good" } });
    celebrate();
    toast(text, "good");
    sync();
    await tween.wait(1.3);
    if (!d.alive() || state.done) return;
    state.busy = false;
    if (state.stop < spec.stops.length) return sync();
    if (phaseOf(spec, state) > 0 && spec.asks?.length) {
      sync();
      return askNow();
    }
    win();
  };

  /** A question answered right: the next one, or the level is won. */
  const answered = async (text: string) => {
    state.busy = true;
    celebrate();
    toast(text, "good");
    sync();
    await tween.wait(2.2);
    if (!d.alive() || state.done) return;
    Object.assign(state, { ask: state.ask + 1, busy: false });
    if (state.ask < (spec.asks?.length ?? 0)) {
      sync();
      return askNow();
    }
    win();
  };

  const rows = () => scene.layer.rows;
  return { palette, rows, toast, hud, sync, idle, intro, askNow, fault, reach, answered, floatAt, lose };
}

export type Flow = ReturnType<typeof createFlow>;
