import * as THREE from "three";
import { includes, map } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { heightOf, need, starsFor } from "./rules";
import { unadded, unburned, type RoundInfo } from "./round";
import type { Scene } from "./scene";
import { hudItems, phaseFor, type SessionState } from "./state";
import { fill, kindName } from "./text";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  infos: RoundInfo[];
  emit: (e: GameEvent) => void;
  refresh: () => void;
  alive: () => boolean;
}

/** Rounds, the ledger (burning and carving diagonal slips), the gong, penalties and how a level ends. */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, infos, emit } = d;
  const { palette } = stage;
  const info = () => infos[state.round] ?? infos[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, info(), state, labels) });
  const sync = () => {
    hud();
    d.refresh();
  };
  const at = (o: THREE.Object3D, y: number) => o.getWorldPosition(new THREE.Vector3()).setY(y);

  const lose = async (reason: string, wait = 0.8) => {
    if (state.done) return;
    Object.assign(state, { done: true, held: null });
    sync();
    await tween.wait(wait);
    if (d.alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs one blessing; the level is lost when they run out. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, blessings: state.blessings - 1, held: null });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    sync();
    if (state.blessings <= 0) void lose(fill(labels.loseBlessings, { why }), 1.2);
  };

  const intro = () => {
    const r = info();
    const extra = state.phase === "strip" ? labels.stripIntro : "";
    toast(fill(labels.roundIntro, { elder: r.spec.elder, kind: kindName(labels, r.spec.kind), extra }), "info");
  };

  const openRound = (i: number) => {
    const r = infos[i];
    Object.assign(state, { round: i, phase: phaseFor(r), placed: {}, slots: {}, held: null, burned: [], added: [], hover: null, busy: false });
    scene.setRound(r);
    scene.dropIn();
    sync();
    intro();
  };

  /** The round is settled: the next elder comes, or the level is won. */
  const settle = async () => {
    state.busy = true;
    state.phase = "settled";
    sync();
    const more = state.round + 1 < infos.length;
    await tween.wait(more ? 1.5 : 0.7);
    if (!d.alive() || state.done) return;
    if (more) return openRound(state.round + 1);
    state.done = true;
    const stars = starsFor(state.mistakes, state.low === state.built);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, low: state.low, built: state.built }) });
  };

  /** Every stone stands: count the terraces, then carve diagonals (close rounds) or settle. */
  const finishBuild = () => {
    const r = info();
    const h = heightOf(state.placed);
    const low = r.par !== null && h <= r.par;
    Object.assign(state, { built: state.built + 1, low: state.low + (low ? 1 : 0), held: null });
    scene.layer.stones.forEach((s) => burst(stage, at(s.group, s.group.position.y + 1), palette.gold, 8));
    const verdict = fill(low ? labels.roundLow : labels.roundTall, { h, par: r.par ?? h });
    if (r.spec.ledger !== "close") {
      toast(verdict, low ? "good" : "info");
      return void settle();
    }
    state.phase = "close";
    toast(`${verdict} ${labels.closeIntro}`, "info");
    sync();
  };

  const gong = () => {
    const r = info();
    if (state.busy || state.done) return;
    if (state.phase !== "build") return toast(state.phase === "strip" ? labels.needStrip : labels.needClose, "info");
    scene.gong.strike();
    if (!r.impossible) return penalize(fill(labels.gongWrong, { hint: r.spec.hint ?? "" }));
    floatText(stage, at(scene.gong.group, 2.2), labels.floatGong, palette.soga);
    burst(stage, at(scene.gong.group, 1.2), palette.soga, 18);
    toast(fill(labels.gongRight, { why: r.spec.why ?? "" }), "good");
    void settle();
  };

  /** Strip rounds: a diagonal slip burns (R ∖ Id); any other slip must stay. */
  const burn = (i: number) => {
    const r = info();
    const slip = r.slips[i];
    if (!slip || state.busy || state.done || includes(state.burned, i)) return;
    const [x, y] = map(slip.pair, r.label);
    if (slip.kind !== "diag") return penalize(fill(labels.burnWrong, { x, y }));
    state.burned = [...state.burned, i];
    const done = unburned(r, state.burned).length === 0;
    if (done) state.phase = "build";
    toast(done ? labels.stripDone : fill(labels.burnOk, { x }), "good");
    sync();
  };

  /** Close rounds: a diagonal slip is carved in (R ∪ Id); a decoy breaks the order. */
  const carve = (i: number) => {
    const r = info();
    const slip = r.basket[i];
    if (!slip || state.busy || state.done || includes(state.added, i)) return;
    const [x, y] = map(slip.pair, r.label);
    if (slip.kind !== "diag") return penalize(fill(need(r.order, slip.pair[0], slip.pair[1]) === "above" ? labels.addReverse : labels.addFree, { x, y }));
    state.added = [...state.added, i];
    if (unadded(r, state.added).length > 0) {
      toast(fill(labels.addOk, { x }), "good");
      return sync();
    }
    toast(labels.closeDone, "good");
    floatText(stage, at(scene.lontar.title, scene.lontar.title.position.y + 0.3), labels.floatOk, palette.nila);
    void settle();
  };

  return { toast, hud, sync, info, lose, penalize, intro, openRound, finishBuild, gong, burn, carve };
}

export type Flow = ReturnType<typeof createFlow>;
