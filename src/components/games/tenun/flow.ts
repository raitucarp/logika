import * as THREE from "three";
import { shake } from "../engine";
import { hudItems } from "./state";
import { cardText } from "./text";
import { fill } from "./peg-text";
import { startWork } from "./work";
import type { ToastTone } from "../engine/types";
import { createDelivery } from "./delivery";
import type { FlowDependencies } from "./flow-dependencies";
import { createOrderMoves } from "./order-moves";

/** Orders, tool uses, loading, undoing, delivering, penalties and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const {
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    information: orderInformation,
    emit,
    refresh,
    alive,
  } = dependencies;
  const { palette } = stage;
  const currentOrder = () => orderInformation[state.order] ?? orderInformation[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, currentOrder(), state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const at = (node: THREE.Object3D, y: number) => node.getWorldPosition(new THREE.Vector3()).setY(y);
  const idle = () => !state.isBusy && !state.isDone;

  const lose = async (reason: string, wait = 0.8) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs two threads; the level is lost when they run out. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, threads: Math.max(0, state.threads - 2) });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    synchronize();
    if (state.threads <= 0) void lose(fill(labels.loseThreads, { why }), 1.4);
  };

  const intro = () => {
    const specification = currentOrder().specification;
    toast(
      fill(labels.orderIntro, { customer: specification.customer, title: specification.title, ask: specification.ask }),
      "info"
    );
  };

  const openOrder = (index: number) => {
    const openedOrder = orderInformation[index];
    Object.assign(state, {
      order: index,
      work: startWork(openedOrder),
      history: [],
      marked: [],
      uses: 0,
      hover: null,
      isBusy: false,
    });
    scene.setOrder(openedOrder, cardText(openedOrder, labels, !!specification.hints));
    synchronize();
    intro();
  };
  const { chooseTool, load, undo, toggle } = createOrderMoves({
    currentOrder,
    idle,
    state,
    lose,
    labels,
    scene,
    toast,
    penalize,
    synchronize,
  });
  const { deliver } = createDelivery({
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
  });

  return {
    toast,
    hud,
    sync: synchronize,
    information: currentOrder,
    lose,
    penalize,
    intro,
    openOrder,
    chooseTool,
    load,
    undo,
    toggle,
    deliver,
  };
}

export type Flow = ReturnType<typeof createFlow>;
