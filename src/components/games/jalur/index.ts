import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createBoarding } from "./boarding";
import { createCalls } from "./calls";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { fill } from "./text";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Kursi Pacu Jalur": a seating-and-race game on the Kuantan river at Teluk
 * Kuantan. In the first phase of a level the rowers of each clan board the
 * endless jalur and the player seats them by the source's rule: clan 0 takes
 * the first empty seat, skips one, takes the next…, clan 1 does the same on
 * the seats still empty, so ⟨n, m⟩ sits in seat 2ⁿ(2m + 1) and every seat is
 * filled exactly once. In the second phase Sari's drum calls seats or rowers
 * during the race: who sits in seat 48 (halve until odd), which seat or code
 * (h(n, m) = 2ⁿ(2m + 1) − 1) belongs to a rower. Quick right answers drive
 * the jalur forward; a late twist seats rowers in 2ⁿ·3ᵐ, where some seats
 * stay empty and the answer is "kosong". Stars come from mistakes, slow
 * answers and the race time.
 */
export const jalurGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const holder: { view: ReturnType<typeof createView> | null } = { view: null };
  const refresh = () => holder.view?.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const boarding = createBoarding(spec, labels, state, flow, scene);
  const view = createView(scene, spec, labels, boarding);
  holder.view = view;
  const calls = createCalls(spec, labels, state, flow, scene, boarding);
  const input = createInput(stage, state, labels, { flow, boarding, calls, scene, onHover: () => view.syncMarkers(state) });
  const layout = createLayout(stage, spec, labels, (plan) => {
    const { W } = plan;
    state.offset = Math.floor(state.offset / W) * W;
    scene.place(plan);
    refresh();
  });

  layout.fit();
  if (state.phase === "naik") {
    flow.toast(spec.board?.say ?? fill(labels.introBoard, { n: spec.board?.rowers.length ?? 0 }), "info");
    flow.sync();
  } else flow.openCall(0, `${labels.raceStart} `);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    flow.tick(deltaSeconds);
    const lead = spec.race?.rival && state.phase !== "naik" ? state.rival - state.progress : null;
    scene.tick(deltaSeconds, elapsed, state.travel, state.beat, lead);
    view.tick(deltaSeconds, state, flow.life.stroke);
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
