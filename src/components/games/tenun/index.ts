import { floor, map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./modes";
import { orderInformation } from "./order";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification, OrderSpecification } from "./types";

/**
 * "Bengkel Penenun Relasi": a crafting puzzle in an ulos workshop on Lake
 * Toba. Customers bring order cards showing a thread pattern (a relation) or
 * a set of lit pegs; the player loads spools onto the pine workbench and
 * chains tool stations (Membalik R⁻¹, Menyambung (R | S), Memangkas R↾A,
 * Menyorot R[A], Gabung ∪, Buang ∖) to craft exactly that pattern with as
 * few thread-costing tool uses as possible. Closure orders splice powers
 * Rⁿ⁺¹ = Rⁿ | R onto a cloth until nothing new appears (R⁺), plus the Id
 * loops for R*. Wrong deliveries are explained by the concept behind them.
 */
export const tenunGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const describeOrder = (order: OrderSpecification, index: number) => orderInformation(specification, order, index);
  const information = map(specification.orders, describeOrder);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification, information[0]);
  const readCurrentOrder = () => information[state.order] ?? information[0];
  const view = createView(labels, scene, stage.palette, readCurrentOrder);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, information, emit, refresh, alive });
  const controller = createController(labels, state, flow, refresh);
  const input = createInput(stage, state, controller, flow);

  flow.openOrder(0);
  const readOrderIndex = () => state.order;
  // Portrait phones get their own arrangement; it follows the canvas shape at runtime.
  const layout = createLayout({ stage, scene, specification, labels, information, current: readOrderIndex, refresh });
  layout.fit();
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.time === null || state.isDone) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) flow.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.5);
  };

  const stopTick = stage.onFrame(advanceFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
