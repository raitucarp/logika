import * as THREE from "three";
import { includes, sortBy, sumBy, without } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import type { OrderInfo } from "./order";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { aText, benchText, cardText, fill, noteText, verdictText } from "./text";
import { judge } from "./verdict";
import { applyTool, loadWork, startWork } from "./work";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly infos: OrderInfo[];
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Orders, tool uses, loading, undoing, delivering, penalties and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, infos, emit, refresh, alive } = deps;
  const { palette } = stage;
  const info = () => infos[state.order] ?? infos[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, info(), state, labels) });
  const sync = () => {
    hud();
    refresh();
  };
  const at = (node: THREE.Object3D, y: number) => node.getWorldPosition(new THREE.Vector3()).setY(y);
  const idle = () => !state.isBusy && !state.isDone;

  const lose = async (reason: string, wait = 0.8) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs two threads; the level is lost when they run out. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, threads: Math.max(0, state.threads - 2) });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    sync();
    if (state.threads <= 0) void lose(fill(labels.loseThreads, { why }), 1.4);
  };

  const intro = () => {
    const spec = info().spec;
    toast(fill(labels.orderIntro, { customer: spec.customer, title: spec.title, ask: spec.ask }), "info");
  };

  const openOrder = (index: number) => {
    const info = infos[index];
    Object.assign(state, { order: index, work: startWork(info), history: [], marked: [], uses: 0, hover: null, isBusy: false });
    scene.setOrder(info, cardText(info, labels, !!spec.hints));
    sync();
    intro();
  };

  const useTool = (index: number) => {
    const order = info();
    const tool = order.tools[index];
    if (!tool || !idle()) return;
    if (state.threads <= 0) return void lose(labels.loseEmpty);
    const out = applyTool(order, state.work, tool, state.marked, aText(order, state.marked));
    scene.layer.stations[index]?.bump();
    match(out)
      .with({ kind: "empty" }, () => toast(labels.needLoad, "info"))
      .with({ kind: "needA" }, () => toast(labels.needA, "info"))
      .with({ kind: "onSet" }, () => penalize(labels.onSet))
      .with({ kind: "done" }, ({ work, note }) => {
        Object.assign(state, { history: [...state.history, state.work], work, uses: state.uses + 1, totalUses: state.totalUses + 1, threads: state.threads - 1 });
        toast(noteText(order, labels, note, state.marked), "info");
        sync();
      })
      .exhaustive();
  };

  const load = (id: string) => {
    const order = info();
    if (!idle()) return;
    if (order.isClosure) return toast(labels.rackClosure, "info");
    state.history = [...state.history, state.work];
    state.work = loadWork(order, id);
    scene.layer.spools.get(id)?.bump();
    toast(fill(labels.loaded, { s: id, bench: benchText(order, labels, state.work) }), "info");
    sync();
  };

  const undo = () => {
    if (!idle()) return;
    scene.urai.bump();
    const previous = state.history[state.history.length - 1];
    if (!previous) return toast(labels.nothingUndo, "info");
    Object.assign(state, { work: previous, history: state.history.slice(0, -1) });
    toast(fill(labels.undone, { bench: benchText(info(), labels, previous) }), "info");
    sync();
  };

  const toggle = (peg: string) => {
    const order = info();
    if (!idle()) return;
    if (!order.isUsingA) return toast(fill(labels.noA, { name: order.name(peg) }), "info");
    state.marked = includes(state.marked, peg) ? without(state.marked, peg) : sortBy([...state.marked, peg], (character) => order.pegs.indexOf(character));
    toast(fill(labels.aNow, { a: aText(order, state.marked) }), "info");
    sync();
  };

  /** Hand the bench to the customer: the next order comes, or the level is won. */
  const deliver = async () => {
    const order = info();
    if (!idle()) return;
    scene.antar.bump();
    const verdict = judge(order, state.work);
    if (verdict.kind !== "ok") {
      floatText(stage, at(scene.card.group, 2.2), labels.floatWrong, palette.soga);
      return penalize(verdictText(order, labels, verdict));
    }
    state.isBusy = true;
    burst(stage, at(scene.card.group, 1.2), palette.gold, 24);
    floatText(stage, at(scene.card.group, 2.4), labels.floatDone, palette.sage);
    toast(fill(labels.delivered, { customer: order.spec.customer, formula: order.spec.formula }), "good");
    sync();
    const hasMore = state.order + 1 < infos.length;
    await tween.wait(hasMore ? 1.4 : 0.8);
    if (!alive() || state.isDone) return;
    if (hasMore) return openOrder(state.order + 1);
    state.isDone = true;
    const par = sumBy(infos, ({ spec }) => spec.par);
    emit({ type: "win", stars: starsFor(state.totalUses, par, state.mistakes), note: fill(labels.winNote, { uses: state.totalUses, par, mistakes: state.mistakes }) });
  };

  return { toast, hud, sync, info, lose, penalize, intro, openOrder, useTool, load, undo, toggle, deliver };
}

export type Flow = ReturnType<typeof createFlow>;
