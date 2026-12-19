import { floor, map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./modes";
import { orderInfo } from "./order";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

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
export const tenunGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const infos = map(spec.orders, (order, index) => orderInfo(spec, order, index));
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec, infos[0]);
  const view = createView(labels, scene, stage.palette, () => infos[state.order] ?? infos[0]);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, infos, emit, refresh, alive });
  const controller = createController(labels, state, flow, refresh);
  const input = createInput(stage, state, controller, flow);

  flow.openOrder(0);
  // Portrait phones get their own arrangement; it follows the canvas shape at runtime.
  const layout = createLayout({ stage, scene, spec, labels, infos, current: () => state.order, refresh });
  layout.fit();

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.time === null || state.isDone) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) flow.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.5);
  });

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
