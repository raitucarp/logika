import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createOutcomes } from "./outcome";
import { createCaster } from "./cast";
import { createController } from "./controller";
import { createInput } from "./input";
import { createFramer } from "./frame";
import type { Labels, Specification } from "./types";

/**
 * "Jala Jembatan Koordinat": a coordinate deduction game in a fishing bay.
 * Jetty posts are the first coordinate, bridge spans the second (and hanging
 * cage layers the third). Schools hide at crossings ⟨x, y⟩; the player reads
 * clues written as ordered pairs, unordered sets, Wiener–Kuratowski sets,
 * nested triples or flag words, aims, and casts a limited stock of nets.
 * Empty nets bring up ripple readings for deduction; reefs tear nets; whole
 * products A × B and A³ are harvested with sweep nets and a hold sized n·m.
 */
export const jalaGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const out = createOutcomes({
    stage,
    tween,
    specification,
    labels,
    layout: scene.layout,
    state,
    marks: scene.marks,
    boat: scene.boat.group,
    markDone: scene.shore.board.markDone,
    emit,
  });
  const refresh = () => controller.refresh();
  const onHoldLocked = () => controller.holdLocked();
  const caster = createCaster({
    stage,
    tween,
    specification,
    labels,
    layout: scene.layout,
    state,
    out,
    boat: scene.boat,
    marked: scene.marks.has,
    alive,
    refresh,
    onHoldLocked: onHoldLocked,
  });
  const controller = createController({ specification, labels, state, scene, out, cast: caster.cast });
  const castNet = () => void caster.cast();
  const input = createInput(stage, specification, state, scene, controller, castNet);
  const framer = createFramer(stage, scene.arrange);
  const updateFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    scene.boat.tick(deltaSeconds, elapsed);
    if (state.tide === null || state.isDone) return;
    const before = floor(state.tide);
    state.tide = Math.max(0, state.tide - deltaSeconds);
    if (floor(state.tide) !== before) out.hud();
    if (state.tide <= 0) out.lose(labels.loseTide);
  };

  const stopTick = stage.onFrame(updateFrame);
  framer.fit();
  controller.refresh();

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
