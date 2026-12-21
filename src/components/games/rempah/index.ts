import { createTweener, EASE } from "../engine";
import type { GameModule } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFit } from "./fit";
import { createInput } from "./input";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { HarbourView } from "./harbour-parts";

/**
 * "Jaring Pelabuhan Rempah": a sailing and route-planning trade game in the
 * invented Nusa Rempah islands. The harbours are the vertices V and the one-way seasonal
 * lanes are the edges E ⊆ V² of a directed graph G = ⟨V, E⟩: ⟨a, b⟩ is a lane
 * from a to b, never back, and ⟨a, a⟩ a harbour circuit for resting a day.
 * Some levels hand over only the captain's ledger (E as pairs, or as a rule)
 * and the player charts the lanes; others show the chart and the player
 * corrects the ledger, V included. Then the kora-kora delivers cloves and
 * nutmeg along paths of arrows within limited days and water, through the
 * monsoon, reporting orders no path can reach; the shortest voyage earns
 * the stars.
 */
export const rempahGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive: isSessionAlive });
  const readFlow = () => flow;
  const controller = createController({ specification, labels, state, emit, refresh, flow: readFlow });
  const input = createInput(stage, state, controller, flow);

  // Text size, panels and camera follow the canvas size (portrait or wide, phone or desktop).
  const fit = createFit(stage, specification, scene, view, state);
  fit.fit();
  refresh();
  controller.hud();
  flow.intro();
  const raiseHarbour = ({ group }: HarbourView, index: number) => {
    group.scale.setScalar(0.01);
    const growHarbour = () => tween.to(group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack);
    void tween.wait(index * 0.08).then(growHarbour);
  };

  // Harbours rise from the sea one after another when the level opens.
  [...scene.harbours.values()].forEach(raiseHarbour);
  const advanceSea = (deltaSeconds: number, elapsed: number) => {
    fit.fit();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceSea);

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
