import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { blemishOf, starsFor } from "./rules";
import { BANKS } from "./core";
import type { Scene } from "./scene";
import { hudItems, phaseOf, type SessionState } from "./state";
import { fill } from "./text";
import type { BankId, Labels, Specification } from "./types";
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

type FaultKind = "desync" | "wrong";

/** The route's stops one after another, the questions, the patience that faults cost, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const above = (bank: BankId, y = 1.6) => scene.world(scene.raftAt(bank).setY(y));
  const floatAt = (bank: BankId, text: string, color: string) => floatText(stage, above(bank), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const intro = () => {
    const general = state.core.isPlain ? labels.introPlain : labels.introRoute;
    toast(specification.say ? `${specification.say} ${general}` : general, "info");
  };

  const askNow = () => {
    const ask = specification.asks?.[state.ask];
    if (ask) toast(`${labels.introAsk} ${ask.question}`, "info");
  };

  /** A fault (a desync or a wrong answer): patience drops, and the concept says why. */
  const fault = (kind: FaultKind, why: string, bank: BankId | null) => {
    Object.assign(state, {
      desyncs: state.desyncs + (kind === "desync" ? 1 : 0),
      wrong: state.wrong + (kind === "wrong" ? 1 : 0),
      patience: Math.max(0, state.patience - 1),
      flash: { bank: bank ?? "both", tone: "bad" },
    });
    shake(stage, 0.1, 0.3);
    const showBankFault = (bankId: BankId) => {
      scene.layer.rows?.[bankId].wobble();
      floatAt(bankId, labels.floatDesync, palette.soga);
    };
    (bank ? [bank] : BANKS).forEach(showBankFault);
    toast(why, "bad");
    synchronize();
    if (state.patience <= 0) void lose(fill(labels.lose, { why }));
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const stars = starsFor(
      blemishOf({
        faults: state.desyncs + state.wrong,
        moves: state.moves,
        targetMoves: specification.targetMoves,
        slack: specification.slack ?? 0,
      })
    );
    emit({
      type: "win",
      stars,
      note: fill(labels.winNote, {
        desync: state.desyncs,
        wrong: state.wrong,
        moves: state.moves,
        par: specification.targetMoves,
      }),
    });
  };

  const celebrate = () => {
    const burstAboveBank = (bankId: BankId) => burst(stage, above(bankId, 0.9), palette.gold, 22);
    return BANKS.forEach(burstAboveBank);
  };

  /** The route has moved on to stop `next` (by a lever or a claim). */
  const reach = async (next: number, text: string) => {
    Object.assign(state, { stop: next, isBusy: true, flash: { bank: "both", tone: "good" } });
    celebrate();
    toast(text, "good");
    synchronize();
    await tween.wait(1.3);
    if (!alive() || state.isDone) return;
    state.isBusy = false;
    if (state.stop < specification.stops.length) return synchronize();
    if (phaseOf(specification, state) > 0 && specification.asks?.length) {
      synchronize();
      return askNow();
    }
    win();
  };

  /** A question answered right: the next one, or the level is won. */
  const answered = async (text: string) => {
    state.isBusy = true;
    celebrate();
    toast(text, "good");
    synchronize();
    await tween.wait(2.2);
    if (!alive() || state.isDone) return;
    Object.assign(state, { ask: state.ask + 1, isBusy: false });
    if (state.ask < (specification.asks?.length ?? 0)) {
      synchronize();
      return askNow();
    }
    win();
  };

  const rows = () => scene.layer.rows;
  return { palette, rows, toast, hud, synchronize, idle, intro, askNow, fault, reach, answered, floatAt, lose };
}

export type Flow = ReturnType<typeof createFlow>;
