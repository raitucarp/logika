import { map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createBerthing } from "./berthing";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createJudging } from "./judging";
import { createLayout } from "./layout";
import { createRuling } from "./ruling";
import { buildScene } from "./scene";
import { totalSlots } from "./slots";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Kora-Kora Ternate Tidore": a fleet-and-berth strategy game in the strait
 * between Ternate and Tidore. Each level gives two fleets, and each
 * island's harbour has one berth per boat of its own fleet. The player plans
 * a one-to-one berthing of Ternate's boats at Tidore (an injection A → B)
 * and of Tidore's boats at Ternate (B → A), under berth lengths that hide a
 * direct pairing. Two boats in one berth breaks a plan; empty berths are
 * fine. When both plans hold, Om Yusuf names the fleets the same size by the
 * Schröder–Bernstein theorem, trusted here. Endless fleets (ℕ and ℕ × ℕ, ℤ⁺
 * and ℤ, the even numbers and ℕ) take rules instead of hands, ℕ against ℘(ℕ)
 * shows a side that no rule can serve, and a bonus walks the chains that turn
 * two injections into a bijection. Stars come from mistakes and wasted moves.
 */
export const korakoraGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const berthing = createBerthing(specification, labels, state, flow, scene, tween);
  const ruling = createRuling(specification, labels, state, flow, tween);
  const judging = createJudging(specification, labels, state, flow);
  const width = () => scene.layer.plan?.visibleSlots ?? 5;
  const plaqueIds = () => map(scene.layer.plaques?.plaques ?? [], "id");
  const onHover = () => view.synchronizeMarkers(state);
  const input = createInput({
    stage,
    specification,
    labels,
    state,
    flow,
    berthing,
    ruling,
    judging,
    width,
    plaqueIds,
    onHover: onHover,
  });
  const placeStraitPlan = (plan: Plan) => {
    state.offset = Math.max(0, Math.min(state.offset, totalSlots(specification) - plan.visibleSlots));
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, placeStraitPlan);

  layout.fit();
  flow.openStep(0);
  const advanceStraitFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceStraitFrame);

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
