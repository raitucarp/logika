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
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  infos: OrderInfo[];
  emit: (e: GameEvent) => void;
  refresh: () => void;
  alive: () => boolean;
}

/** Orders, tool uses, loading, undoing, delivering, penalties and how a level ends. */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, infos, emit } = d;
  const { palette } = stage;
  const info = () => infos[state.order] ?? infos[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, info(), state, labels) });
  const sync = () => {
    hud();
    d.refresh();
  };
  const at = (o: THREE.Object3D, y: number) => o.getWorldPosition(new THREE.Vector3()).setY(y);
  const idle = () => !state.busy && !state.done;

  const lose = async (reason: string, wait = 0.8) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(wait);
    if (d.alive()) emit({ type: "lose", reason });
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
    const o = info().spec;
    toast(fill(labels.orderIntro, { customer: o.customer, title: o.title, ask: o.ask }), "info");
  };

  const openOrder = (i: number) => {
    const r = infos[i];
    Object.assign(state, { order: i, work: startWork(r), history: [], marked: [], uses: 0, hover: null, busy: false });
    scene.setOrder(r, cardText(r, labels, !!spec.hints));
    sync();
    intro();
  };

  const useTool = (i: number) => {
    const r = info();
    const tool = r.tools[i];
    if (!tool || !idle()) return;
    if (state.threads <= 0) return void lose(labels.loseEmpty);
    const out = applyTool(r, state.work, tool, state.marked, aText(r, state.marked));
    scene.layer.stations[i]?.bump();
    match(out)
      .with({ kind: "empty" }, () => toast(labels.needLoad, "info"))
      .with({ kind: "needA" }, () => toast(labels.needA, "info"))
      .with({ kind: "onSet" }, () => penalize(labels.onSet))
      .with({ kind: "done" }, ({ work, note }) => {
        Object.assign(state, { history: [...state.history, state.work], work, uses: state.uses + 1, totalUses: state.totalUses + 1, threads: state.threads - 1 });
        toast(noteText(r, labels, note, state.marked), "info");
        sync();
      })
      .exhaustive();
  };

  const load = (id: string) => {
    const r = info();
    if (!idle()) return;
    if (r.closure) return toast(labels.rackClosure, "info");
    state.history = [...state.history, state.work];
    state.work = loadWork(r, id);
    scene.layer.spools.get(id)?.bump();
    toast(fill(labels.loaded, { s: id, bench: benchText(r, labels, state.work) }), "info");
    sync();
  };

  const undo = () => {
    if (!idle()) return;
    scene.urai.bump();
    const prev = state.history[state.history.length - 1];
    if (!prev) return toast(labels.nothingUndo, "info");
    Object.assign(state, { work: prev, history: state.history.slice(0, -1) });
    toast(fill(labels.undone, { bench: benchText(info(), labels, prev) }), "info");
    sync();
  };

  const toggle = (peg: string) => {
    const r = info();
    if (!idle()) return;
    if (!r.usesA) return toast(fill(labels.noA, { name: r.name(peg) }), "info");
    state.marked = includes(state.marked, peg) ? without(state.marked, peg) : sortBy([...state.marked, peg], (p) => r.pegs.indexOf(p));
    toast(fill(labels.aNow, { a: aText(r, state.marked) }), "info");
    sync();
  };

  /** Hand the bench to the customer: the next order comes, or the level is won. */
  const deliver = async () => {
    const r = info();
    if (!idle()) return;
    scene.antar.bump();
    const v = judge(r, state.work);
    if (v.kind !== "ok") {
      floatText(stage, at(scene.card.group, 2.2), labels.floatWrong, palette.soga);
      return penalize(verdictText(r, labels, v));
    }
    state.busy = true;
    burst(stage, at(scene.card.group, 1.2), palette.gold, 24);
    floatText(stage, at(scene.card.group, 2.4), labels.floatDone, palette.sage);
    toast(fill(labels.delivered, { customer: r.spec.customer, formula: r.spec.formula }), "good");
    sync();
    const more = state.order + 1 < infos.length;
    await tween.wait(more ? 1.4 : 0.8);
    if (!d.alive() || state.done) return;
    if (more) return openOrder(state.order + 1);
    state.done = true;
    const par = sumBy(infos, (o) => o.spec.par);
    emit({ type: "win", stars: starsFor(state.totalUses, par, state.mistakes), note: fill(labels.winNote, { uses: state.totalUses, par, mistakes: state.mistakes }) });
  };

  return { toast, hud, sync, info, lose, penalize, intro, openOrder, useTool, load, undo, toggle, deliver };
}

export type Flow = ReturnType<typeof createFlow>;
