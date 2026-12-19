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

/** The inspector's stamp, rejecting a contract, the next merchant, and how a level ends. */
export function createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive }: FlowDeps) {
  const { palette } = stage;
  const ids = map(spec.stalls, "id");
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const above = ({ position }: THREE.Object3D, y: number) => position.clone().setY(position.y + y);

  const lose = async (reason: string, wait = 0.9) => {
    if (state.isDone) return;
    state.isDone = true;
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
    const contract = contractOf(spec, state);
    toast(fill(labels.toastIntro, { merchant: contract.merchant, demands: demandsText(labels, contract) }), "info");
  };

  /** The contract is settled: the next merchant arrives with a fresh market, or the level is won. */
  const settle = async () => {
    const hasMore = state.contract + 1 < spec.contracts.length;
    await tween.wait(hasMore ? 1.9 : 0.8);
    if (!alive()) return;
    if (hasMore) {
      const next = spec.contracts[state.contract + 1];
      Object.assign(state, { contract: state.contract + 1, laid: [...(next.start ?? [])], history: [], stamps: {}, reasons: {}, from: null, isBusy: false });
      scene.merchant.figure.scale.setScalar(0.01);
      void tween.to(scene.merchant.figure.scale, { x: 1, y: 1, z: 1 }, 0.4, EASE.outBack);
      hud();
      refresh();
      intro();
      return;
    }
    state.isDone = true;
    const stars = starsFor(state.mistakes, state.isThrifty);
    const par = sumBy(filter(spec.contracts, ({ impossible }) => !impossible), "par");
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, laid: state.laidTotal, par }) });
  };

  const stampDown = async () => {
    const { stamp } = scene.inspector;
    await tween.to(stamp.position, { y: 0.3 }, 0.14, EASE.inOutCubic);
    await tween.to(stamp.position, { y: 0.56 }, 0.18, EASE.outCubic);
  };

  const check = async () => {
    if (state.isBusy || state.isDone) return;
    Object.assign(state, { isBusy: true, from: null });
    hud();
    refresh();
    await stampDown();
    if (!alive()) return;
    const contract = contractOf(spec, state);
    const verdict = inspect(ids, contract, state.laid);
    const bad = filter(verdict.results, ({ isOk }) => !isOk);
    Object.assign(state, {
      stamps: fromPairs(map(verdict.results, ({ prop, isOk }): [string, Stamp] => [prop, isOk ? "pass" : "fail"])),
      reasons: fromPairs(map(bad, (badgeResult) => [badgeResult.prop, explain(labels, badgeResult)])),
    });
    refresh();
    if (!verdict.isOk) floatText(stage, above(scene.inspector.group, 2.3), labels.floatFail, palette.soga);
    if (verdict.isOk) {
      Object.assign(state, { laidTotal: state.laidTotal + verdict.laid, isThrifty: state.isThrifty && verdict.laid <= contract.par });
      scene.stalls.forEach(({ group }) => burst(stage, above(group, 1.2), palette.gold, 12));
      floatText(stage, above(scene.inspector.group, 2.2), labels.floatPass, palette.nila);
      toast(fill(labels.toastPass, { merchant: contract.merchant, n: verdict.laid, par: contract.par }), "good");
      hud();
      return settle();
    }
    const first = head(bad);
    const why = first ? (state.reasons[first.prop] ?? "") : fill(labels.toastExact, { merchant: contract.merchant, n: verdict.laid, par: contract.par });
    await penalize(why);
    state.isBusy = state.isDone;
  };

  const reject = async () => {
    if (state.isBusy || state.isDone) return;
    const contract = contractOf(spec, state);
    state.from = null;
    if (!contract.impossible) return penalize(fill(labels.rejectWrong, { merchant: contract.merchant, hint: contract.hint ?? "" }));
    state.isBusy = true;
    burst(stage, above(scene.reject.group, 1.2), palette.soga, 18);
    floatText(stage, above(scene.reject.group, 1.6), labels.floatReject, palette.soga);
    toast(fill(labels.rejectRight, { merchant: contract.merchant, why: contract.why ?? "" }), "good");
    hud();
    refresh();
    return settle();
  };

  return { check, reject, intro, lose };
}

export type Flow = ReturnType<typeof createFlow>;
