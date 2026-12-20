import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createBoarding } from "./boarding";
import { createCalls } from "./calls";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { fill } from "./seat-text";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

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
export const jalurGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const holder: { view: ReturnType<typeof createView> | null } = { view: null };
  const refresh = () => holder.view?.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const boarding = createBoarding(specification, labels, state, flow, scene);
  const view = createView(scene, specification, labels, boarding);
  holder.view = view;
  const calls = createCalls(specification, labels, state, flow, scene, boarding);
  const onHover = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, labels, { flow, boarding, calls, scene, onHover: onHover });
  const placeLayout = (plan: Plan) => {
    const { visibleSeats } = plan;
    state.offset = Math.floor(state.offset / visibleSeats) * visibleSeats;
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, placeLayout);

  layout.fit();
  if (state.phase === "naik") {
    flow.toast(
      specification.board?.say ?? fill(labels.introBoard, { n: specification.board?.rowers.length ?? 0 }),
      "info"
    );
    flow.synchronize();
  } else flow.openCall(0, `${labels.raceStart} `);
  const updateFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    flow.tick(deltaSeconds);
    const lead = specification.race?.rival && state.phase !== "naik" ? state.rival - state.progress : null;
    scene.tick(deltaSeconds, elapsed, state.travel, state.beat, lead);
    view.tick(deltaSeconds, state, flow.life.stroke);
  };

  const stopTick = stage.onFrame(updateFrame);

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
