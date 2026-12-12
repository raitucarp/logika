import { floor, map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { orderInfo } from "./order";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/** In-world text grows on portrait phones, where the workshop is fitted to the narrow width. */
const textScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.width / rect.height < 1.1 ? 1.3 : 1;
};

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
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const infos = map(spec.orders, (o, i) => orderInfo(spec, o, i));
  const scene = buildScene(stage, spec, labels, textScale(stage));
  const state = createState(spec, infos[0]);
  const view = createView(labels, scene, stage.palette, () => infos[state.order] ?? infos[0]);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, infos, emit, refresh, alive });
  const ctl = createController(labels, state, flow, refresh);
  const input = createInput(stage, state, ctl, flow);

  flow.openOrder(0);
  const framer = createFramer(stage, scene.frameBox());
  framer.fit();

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
    if (state.time === null || state.done) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - dt);
    if (floor(state.time) !== before) flow.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.5);
  });

  return {
    dispose: () => {
      life.alive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
