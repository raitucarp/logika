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
import type { Labels, Spec } from "./types";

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
export const korakoraGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const berthing = createBerthing(spec, labels, state, flow, scene, tween);
  const ruling = createRuling(spec, labels, state, flow, tween);
  const judging = createJudging(spec, labels, state, flow);
  const width = () => scene.layer.plan?.W ?? 5;
  const plaqueIds = () => map(scene.layer.plaques?.plaques ?? [], "id");
  const input = createInput({ stage, spec, labels, state, flow, berthing, ruling, judging, width, plaqueIds, onHover: () => view.syncMarkers(state) });
  const layout = createLayout(stage, spec, labels, (plan) => {
    state.offset = Math.max(0, Math.min(state.offset, totalSlots(spec) - plan.W));
    scene.place(plan);
    refresh();
  });

  layout.fit();
  flow.openStep(0);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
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
