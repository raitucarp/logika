import { map, max, min } from "lodash-es";
import { createTweener, EASE } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer, type ScreenBox } from "./frame";
import { createInput } from "./input";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Phase, Spec } from "./types";

/** In-world text grows on portrait phones, where the sea is fitted to the narrow width. */
const textScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.width / rect.height < 1.1 ? 1.3 : 1;
};

const union = (boxes: ScreenBox[]): ScreenBox => ({
  sx0: min(map(boxes, "sx0")) ?? -5,
  sx1: max(map(boxes, "sx1")) ?? 5,
  sy0: min(map(boxes, "sy0")) ?? -3,
  sy1: max(map(boxes, "sy1")) ?? 3,
});

/**
 * "Jaring Pelabuhan Rempah": a sailing and route-planning trade game in the
 * Maluku islands. The harbours are the vertices V and the one-way seasonal
 * lanes are the edges E ⊆ V² of a directed graph G = ⟨V, E⟩: ⟨a, b⟩ is a lane
 * from a to b, never back, and ⟨a, a⟩ a harbour circuit for resting a day.
 * Some levels hand over only the captain's ledger (E as pairs, or as a rule)
 * and the player charts the lanes; others show the chart and the player
 * corrects the ledger, V included. Then the kora-kora delivers cloves and
 * nutmeg along paths of arrows within limited days and water, through the
 * monsoon, reporting orders no path can reach; the shortest voyage earns
 * the stars.
 */
export const rempahGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, textScale(stage));
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive: () => life.alive });
  const ctl = createController({ spec, labels, state, emit, refresh, flow: () => flow });
  const input = createInput(stage, state, ctl, flow);

  // Frame the largest board of every task this level has, so the camera never jumps between tasks.
  const phases: Phase[] = [...(spec.chart ? (["chart"] as const) : []), ...(spec.write ? (["write"] as const) : []), "voyage"];
  const ledgerSizes = map(phases, (phase) => {
    view.sync({ ...state, phase });
    return scene.ledger.size();
  });
  scene.arrange(ledgerSizes);
  const boxes = map(phases, (phase) => {
    view.sync({ ...state, phase });
    return scene.frameBox();
  });
  refresh();
  const framer = createFramer(stage, union(boxes));
  framer.fit();
  ctl.hud();
  flow.intro();

  // Harbours rise from the sea one after another when the level opens.
  [...scene.harbours.values()].forEach((h, i) => {
    h.group.scale.setScalar(0.01);
    void tween.wait(i * 0.08).then(() => tween.to(h.group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack));
  });

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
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
