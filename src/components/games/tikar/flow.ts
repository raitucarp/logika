import * as THREE from "three";
import { forEach, head, includes, sumBy, values } from "lodash-es";
import { burst, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { cellsOf, inspect, keyCell, sameRelation, starsFor } from "./rules";
import { clock, hudItems, orderOf, startingMat, type SessionState } from "./state";
import { explainChoice, explainExtra, explainMissing, fill } from "./text";
import type { Scene } from "./scene";
import type { Labels, Spec } from "./types";

/** Inspections, order changes and how a level ends. */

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

export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const center = () => new THREE.Vector3((spec.members.length - 1) / 2, 0.6, (spec.members.length - 1) / 2);

  const lose = (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    hud();
    emit({ type: "lose", reason });
  };

  const win = () => {
    state.isDone = true;
    const stars = starsFor(state.failed, state.elapsed, spec.par);
    emit({ type: "win", stars, note: fill(labels.winNote, { failed: state.failed, time: clock(state.elapsed) }) });
  };

  const openOrder = (ix: number) => {
    const order = spec.orders[ix];
    Object.assign(state, { orderIx: ix, dyed: startingMat(spec, order), isLocked: order.kind === "decode", tool: "dot", preview: null, wrong: [] });
    state.why.clear();
    scene.mat.clearMarks();
    scene.board.show(order);
    scene.rack.showChoices(order.kind === "decode" ? order : null, []);
    state.isBusy = false;
    refresh();
    hud();
    toast(order.say, "info");
    checkStuck();
  };

  const finishOrder = async () => {
    const order = orderOf(spec, state);
    state.isBusy = true;
    state.why.clear();
    scene.mat.clearMarks();
    scene.mat.ripple();
    burst(stage, center(), stage.palette.gold, 30);
    toast(order.done, "good");
    hud();
    await tween.wait(0.9);
    if (!alive() || state.isDone) return;
    if (state.orderIx + 1 >= spec.orders.length) win();
    else openOrder(state.orderIx + 1);
  };

  /** A failed inspection costs a chance; the last one ends the level with the explanation. */
  const fail = (text: string) => {
    state.failed += 1;
    state.chances -= 1;
    shake(stage, 0.1, 0.3);
    if (state.chances <= 0) return lose(fill(labels.loseChances, { why: text }));
    toast(text, "bad");
    hud();
  };

  /** Ring the kentongan: the customer inspects the mat crossing by crossing. */
  const deliver = () => {
    const order = orderOf(spec, state);
    if (state.isBusy || state.isDone) return;
    if (order.kind === "decode") return toast(labels.pickChoice, "info");
    scene.rack.ring();
    const { extra, missing } = inspect([...state.dyed], cellsOf(spec, order.rule));
    if (extra.length + missing.length === 0) return void finishOrder();
    state.why.clear();
    scene.mat.clearMarks();
    forEach(extra, (key) => {
      scene.mat.mark(keyCell(key), "wrong");
      state.why.set(key, explainExtra(spec, order, labels, keyCell(key)));
    });
    const miss = head(missing);
    if (miss) {
      scene.mat.mark(keyCell(miss), "miss");
      state.why.set(miss, explainMissing(spec, order, labels, keyCell(miss)));
    }
    const first = state.why.get(head(extra) ?? miss ?? "") ?? "";
    fail(`${first} ${fill(labels.failedMore, { extra: extra.length, missing: missing.length })}`);
  };

  /** Pick a reading of the old mat on the loom. */
  const choose = (index: number) => {
    const order = orderOf(spec, state);
    if (state.isBusy || state.isDone || order.kind !== "decode" || !order.choices[index]) return;
    const choice = order.choices[index];
    const why = explainChoice(spec, order, labels, choice);
    if (includes(state.wrong, index)) return toast(why, "info");
    if (sameRelation(cellsOf(spec, choice.rule), cellsOf(spec, order.rule))) return void finishOrder();
    state.wrong = [...state.wrong, index];
    scene.rack.showChoices(order, state.wrong);
    fail(why);
  };

  /** Out of dye and stamps while crossings of the order are still plain: the mat cannot be finished. */
  const checkStuck = () => {
    const order = orderOf(spec, state);
    if (order.kind !== "weave" || sumBy(values(state.uses), (use) => use ?? 0) > 0) return;
    const { missing } = inspect([...state.dyed], cellsOf(spec, order.rule));
    const miss = head(missing);
    if (miss) lose(fill(labels.loseDye, { why: explainMissing(spec, order, labels, keyCell(miss)) }));
  };

  return { toast, hud, lose, openOrder, deliver, choose, checkStuck };
}

export type Flow = ReturnType<typeof createFlow>;
