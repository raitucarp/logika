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
import type { Labels, Spec } from "./types";

/**
 * "Jala Jembatan Koordinat": a coordinate deduction game in a fishing bay.
 * Jetty posts are the first coordinate, bridge spans the second (and hanging
 * cage layers the third). Schools hide at crossings ⟨x, y⟩; the player reads
 * clues written as ordered pairs, unordered sets, Wiener–Kuratowski sets,
 * nested triples or flag words, aims, and casts a limited stock of nets.
 * Empty nets bring up ripple readings for deduction; reefs tear nets; whole
 * products A × B and A³ are harvested with sweep nets and a hold sized n·m.
 */
export const jalaGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const out = createOutcomes({
    stage,
    tween,
    spec,
    labels,
    layout: scene.layout,
    state,
    marks: scene.marks,
    boat: scene.boat.group,
    markDone: scene.shore.board.markDone,
    emit,
  });
  const refresh = () => ctl.refresh();
  const caster = createCaster({
    stage,
    tween,
    spec,
    labels,
    layout: scene.layout,
    state,
    out,
    boat: scene.boat,
    marked: scene.marks.has,
    alive,
    refresh,
    onHoldLocked: () => ctl.holdLocked(),
  });
  const ctl = createController({ spec, labels, state, scene, out, cast: caster.cast });
  const input = createInput(stage, spec, state, scene, ctl, () => void caster.cast());
  const framer = createFramer(stage, scene.arrange);

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.boat.tick(dt, elapsed);
    if (state.tide === null || state.done) return;
    const before = floor(state.tide);
    state.tide = Math.max(0, state.tide - dt);
    if (floor(state.tide) !== before) out.hud();
    if (state.tide <= 0) out.lose(labels.loseTide);
  });
  framer.fit();
  ctl.refresh();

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
