import * as THREE from "three";
import { filter, fromPairs, head, map, sumBy } from "lodash-es";
import { burst, EASE, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { inspect, starsFor } from "./rules";
import type { Scene } from "./scene";
import { contractOf, hudItems, type SessionState, type Stamp } from "./state";
import { demandsText, explain, fill } from "./text";
import type { Labels, Spec } from "./types";

interface FlowDeps {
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

/** The inspector's stamp, rejecting a contract, the next merchant, and how a level ends. */
export function createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive }: FlowDeps) {
  const { palette } = stage;
  const ids = map(spec.stalls, "id");
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const above = (o: THREE.Object3D, y: number) => o.position.clone().setY(o.position.y + y);

  const lose = async (reason: string, wait = 0.9) => {
    if (state.done) return;
    state.done = true;
    hud();
    refresh();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs one measure of stamp ink; the level is lost when it runs out. */
  const penalize = async (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, checksLeft: state.checksLeft - 1 });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    hud();
    refresh();
    if (state.checksLeft <= 0) await lose(fill(labels.loseChecks, { why }), 1.4);
  };

  const intro = () => {
    const c = contractOf(spec, state);
    toast(fill(labels.toastIntro, { merchant: c.merchant, demands: demandsText(labels, c) }), "info");
  };

  /** The contract is settled: the next merchant arrives with a fresh market, or the level is won. */
  const settle = async () => {
    const more = state.contract + 1 < spec.contracts.length;
    await tween.wait(more ? 1.9 : 0.8);
    if (!alive()) return;
    if (more) {
      const next = spec.contracts[state.contract + 1];
      Object.assign(state, { contract: state.contract + 1, laid: [...(next.start ?? [])], history: [], stamps: {}, reasons: {}, from: null, busy: false });
      scene.merchant.figure.scale.setScalar(0.01);
      void tween.to(scene.merchant.figure.scale, { x: 1, y: 1, z: 1 }, 0.4, EASE.outBack);
      hud();
      refresh();
      intro();
      return;
    }
    state.done = true;
    const stars = starsFor(state.mistakes, state.thrifty);
    const par = sumBy(filter(spec.contracts, (c) => !c.impossible), "par");
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, laid: state.laidTotal, par }) });
  };

  const stampDown = async () => {
    const s = scene.inspector.stamp;
    await tween.to(s.position, { y: 0.3 }, 0.14, EASE.inOutCubic);
    await tween.to(s.position, { y: 0.56 }, 0.18, EASE.outCubic);
  };

  const check = async () => {
    if (state.busy || state.done) return;
    Object.assign(state, { busy: true, from: null });
    hud();
    refresh();
    await stampDown();
    if (!alive()) return;
    const c = contractOf(spec, state);
    const verdict = inspect(ids, c, state.laid);
    const bad = filter(verdict.results, (r) => !r.ok);
    Object.assign(state, {
      stamps: fromPairs(map(verdict.results, (r): [string, Stamp] => [r.prop, r.ok ? "pass" : "fail"])),
      reasons: fromPairs(map(bad, (r) => [r.prop, explain(labels, r)])),
    });
    refresh();
    if (!verdict.ok) floatText(stage, above(scene.inspector.group, 2.3), labels.floatFail, palette.soga);
    if (verdict.ok) {
      Object.assign(state, { laidTotal: state.laidTotal + verdict.laid, thrifty: state.thrifty && verdict.laid <= c.par });
      scene.stalls.forEach((s) => burst(stage, above(s.group, 1.2), palette.gold, 12));
      floatText(stage, above(scene.inspector.group, 2.2), labels.floatPass, palette.nila);
      toast(fill(labels.toastPass, { merchant: c.merchant, n: verdict.laid, par: c.par }), "good");
      hud();
      return settle();
    }
    const first = head(bad);
    const why = first ? (state.reasons[first.prop] ?? "") : fill(labels.toastExact, { merchant: c.merchant, n: verdict.laid, par: c.par });
    await penalize(why);
    state.busy = state.done;
  };

  const reject = async () => {
    if (state.busy || state.done) return;
    const c = contractOf(spec, state);
    state.from = null;
    if (!c.impossible) return penalize(fill(labels.rejectWrong, { merchant: c.merchant, hint: c.hint ?? "" }));
    state.busy = true;
    burst(stage, above(scene.reject.group, 1.2), palette.soga, 18);
    floatText(stage, above(scene.reject.group, 1.6), labels.floatReject, palette.soga);
    toast(fill(labels.rejectRight, { merchant: c.merchant, why: c.why ?? "" }), "good");
    hud();
    refresh();
    return settle();
  };

  return { check, reject, intro, lose };
}

export type Flow = ReturnType<typeof createFlow>;
