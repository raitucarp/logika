import * as THREE from "three";
import { sumBy } from "lodash-es";
import { burst, floatText } from "../engine";
import type { OrderInformation } from "./order";
import { starsFor } from "./rules";
import { verdictText } from "./text";
import { fill } from "./peg-text";
import { judge } from "./verdict";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-dependencies";

export interface DeliveryContext {
  currentOrder: () => OrderInformation;
  idle: () => boolean;
  scene: FlowDependencies["scene"];
  state: FlowDependencies["state"];
  stage: FlowDependencies["stage"];
  at: (node: THREE.Object3D, y: number) => THREE.Vector3;
  labels: FlowDependencies["labels"];
  palette: FlowDependencies["stage"]["palette"];
  penalize: (why: string) => void;
  toast: (text: string, tone: ToastTone) => void;
  synchronize: () => void;
  orderInformation: FlowDependencies["information"];
  tween: FlowDependencies["tween"];
  alive: FlowDependencies["alive"];
  openOrder: (index: number) => void;
  emit: FlowDependencies["emit"];
}

export const createDelivery = ({
  currentOrder,
  idle,
  scene,
  state,
  stage,
  at,
  labels,
  palette,
  penalize,
  toast,
  synchronize,
  orderInformation,
  tween,
  alive,
  openOrder,
  emit,
}: DeliveryContext) => {
  /** Hand the bench to the customer: the next order comes, or the level is won. */
  const deliver = async () => {
    const order = currentOrder();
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
    toast(
      fill(labels.delivered, { customer: order.specification.customer, formula: order.specification.formula }),
      "good"
    );
    synchronize();
    const hasMore = state.order + 1 < orderInformation.length;
    await tween.wait(hasMore ? 1.4 : 0.8);
    if (!alive() || state.isDone) return;
    if (hasMore) return openOrder(state.order + 1);
    state.isDone = true;
    const readPar = ({ specification }: OrderInformation) => specification.par;
    const parent = sumBy(orderInformation, readPar);
    emit({
      type: "win",
      stars: starsFor(state.totalUses, parent, state.mistakes),
      note: fill(labels.winNote, { uses: state.totalUses, par: parent, mistakes: state.mistakes }),
    });
  };

  return { deliver };
};
