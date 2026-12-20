import * as THREE from "three";
import { filter, fromPairs, head, map } from "lodash-es";
import { burst, EASE, floatText } from "../engine";
import { inspect } from "./rules";
import { contractOf, hudItems, type Stamp } from "./state";
import { explain, fill } from "./text";
import type { BadgeResult } from "./rules";
import type { StallView } from "./stall";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-outcomes";
import { createFlowOutcomes } from "./flow-outcomes";

type CreateReasonResult =
  "reflexive" | "symmetric" | "transitive" | "antisymmetric" | "connected" | "irreflexive" | "asymmetric";
const isNotOk = ({ isOk }: BadgeResult) => !isOk;
const createStamp = ({ prop, isOk }: BadgeResult): [string, Stamp] => [prop, isOk ? "pass" : "fail"];

/** The inspector's stamp, rejecting a contract, the next merchant, and how a level ends. */
export function createFlow({
  stage,
  tween,
  specification,
  labels,
  scene,
  state,
  emit,
  refresh,
  alive,
}: FlowDependencies) {
  const { palette } = stage;
  const ids = map(specification.stalls, "id");
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const above = ({ position }: THREE.Object3D, y: number) => position.clone().setY(position.y + y);
  const { lose, penalize, intro, settle } = createFlowOutcomes({
    state,
    hud,
    refresh,
    tween,
    alive,
    emit,
    stage,
    toast,
    labels,
    specification,
    scene,
  });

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
    const contract = contractOf(specification, state);
    const verdict = inspect(ids, contract, state.laid);
    const bad = filter(verdict.results, isNotOk);
    const createReason = (badgeResult: BadgeResult): [CreateReasonResult, string] => [
      badgeResult.prop,
      explain(labels, badgeResult),
    ];
    Object.assign(state, {
      stamps: fromPairs(map(verdict.results, createStamp)),
      reasons: fromPairs(map(bad, createReason)),
    });
    refresh();
    if (!verdict.isOk) floatText(stage, above(scene.inspector.group, 2.3), labels.floatFail, palette.soga);
    if (verdict.isOk) {
      Object.assign(state, {
        laidTotal: state.laidTotal + verdict.laid,
        isThrifty: state.isThrifty && verdict.laid <= contract.targetRibbons,
      });
      const celebrateStall = ({ group }: StallView) => burst(stage, above(group, 1.2), palette.gold, 12);
      scene.stalls.forEach(celebrateStall);
      floatText(stage, above(scene.inspector.group, 2.2), labels.floatPass, palette.nila);
      toast(
        fill(labels.toastPass, { merchant: contract.merchant, n: verdict.laid, par: contract.targetRibbons }),
        "good"
      );
      hud();
      return settle();
    }
    const first = head(bad);
    const why = first
      ? (state.reasons[first.prop] ?? "")
      : fill(labels.toastExact, { merchant: contract.merchant, n: verdict.laid, par: contract.targetRibbons });
    await penalize(why);
    state.isBusy = state.isDone;
  };

  const reject = async () => {
    if (state.isBusy || state.isDone) return;
    const contract = contractOf(specification, state);
    state.from = null;
    if (!contract.impossible)
      return penalize(fill(labels.rejectWrong, { merchant: contract.merchant, hint: contract.hint ?? "" }));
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
