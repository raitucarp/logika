import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { blemishOf, candidates, keyOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill, introText, nextText, orderText } from "./text";
import type { Labels, Order, Pair, Spec } from "./types";
import { posOf } from "./plan";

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

/** Orders one after another, the patience that wrong bushes cost, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const order = (): Order => spec.orders[Math.min(state.order, spec.orders.length - 1)];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
    hud();
    refresh();
  };
  const at = (pair: Pair, y: number) => {
    const { x, z } = posOf(pair);
    return scene.world(new THREE.Vector3(x, y, z));
  };
  const board = () =>
    scene.setBoard({
      title: labels.boardTitle,
      order: state.order < spec.orders.length ? orderText(labels, order()) : labels.boardDone,
      next: nextText(labels, spec.orders, state.order),
    });

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(1.6);
    if (alive()) emit({ type: "lose", reason });
  };

  /** Seconds the last explanation stays readable before the next order's line replaces it. */
  const pace = { hold: 0 };

  /** Opens an order at once (board, HUD); its spoken line waits until the last check could be read. */
  const openOrder = async (index: number) => {
    Object.assign(state, { order: index, isBusy: false });
    board();
    sync();
    if (candidates(spec, order(), state.picked).length === 0) return lose(labels.loseStuck);
    if (pace.hold > 0) await tween.wait(pace.hold);
    pace.hold = 0;
    if (alive() && !state.isDone && state.order === index) toast(introText(labels, order()), "info");
  };

  const win = () => {
    state.isDone = true;
    board();
    sync();
    const stars = starsFor(blemishOf(state.mistakes, state.aims, spec.par));
    emit({ type: "win", stars, note: fill(labels.winNote, { aims: state.aims, par: spec.par, reused: state.reused, mistakes: state.mistakes }) });
  };

  /** A right bush: it is picked, the order is served, the next one opens (or the level is won). */
  const serve = (bush: Pair, isFresh: boolean, why: string) => {
    state.picked = [...state.picked, keyOf(bush)];
    if (!isFresh) state.reused += 1;
    burst(stage, at(bush, 0.6), palette.gold, 26);
    floatText(stage, at(bush, 1.1), isFresh ? labels.floatGood : labels.floatReuse, palette.sage);
    const text = `${why} ${isFresh ? labels.newRailNote : labels.reuseNote}`;
    pace.hold = Math.min(4, Math.max(1.5, text.length * 0.03));
    toast(text, "good");
    sync();
  };

  const next = async () => {
    const hasMore = state.order + 1 < spec.orders.length;
    await tween.wait(hasMore ? 0.5 : 0.9);
    if (!alive() || state.isDone) return;
    if (hasMore) return void openOrder(state.order + 1);
    state.order = spec.orders.length;
    win();
  };

  /** A wrong bush: Depati Ali's patience drops, and the products say why. */
  const wrong = (bush: Pair, why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: Math.max(0, state.patience - 1) });
    shake(stage, 0.1, 0.3);
    scene.layer.board?.frown();
    floatText(stage, at(bush, 1.1), labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.patience <= 0) void lose(fill(labels.losePatience, { why }));
  };

  return { order, toast, hud, sync, redraw: refresh, openOrder, serve, next, wrong, lose };
}

export type Flow = ReturnType<typeof createFlow>;
