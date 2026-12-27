import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./act";
import { createChecking } from "./checking";
import { createFlow } from "./flow";
import { createHover } from "./hover";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Nota Lelang Muncar": a push-crate puzzle on the floor of the fish
 * auction hall at Muncar, laid out as the grid ℕ² of slips ⟨masuk, keluar⟩.
 * A crate stands where its slip says. Pushing it along the diagonal adds
 * (or takes) one crate on both sides, so its class stays: every matching
 * slip lies on one diagonal, and a stall pad accepts any honest crate of
 * its class (⟨0,2⟩ ∼ ⟨4,6⟩ because 0 + 6 = 4 + 2). Any other push is a
 * correction that must be undone. Crates leave over the far edge for far
 * stalls of their class, are added by pushing one into another, multiplied
 * in machines, loaded at the quay smallest first (a + d ≤ b + c), and
 * natural numbers from the shed enter only as ⟨n, 0⟩. Mbah Sumi checks
 * a + d = c + b on demand. Stars: winning, care (no mistakes, no needless
 * corrections or checks) and moves.
 */
export const muncarGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const hover = createHover(specification, labels, scene);
  const refresh = () => {
    view.synchronize(state);
    hover.synchronize(state);
  };
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const plan = () => scene.layer.plan;
  const action = createActions({ specification, labels, state, flow, view, tween, plan, alive });
  const checking = createChecking(stage, specification, labels, state, flow, plan);
  const onHover = () => hover.synchronize(state);
  const input = createInput({
    stage,
    specification,
    labels,
    state,
    flow,
    scene,
    actions: action,
    checking,
    onHover: onHover,
  });
  const placeHallPlan = (nextPlan: Plan) => {
    scene.place(nextPlan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, placeHallPlan);

  layout.fit();
  flow.synchronize();
  if (specification.say) flow.toast(specification.say, "info");
  const advanceHallFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    view.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceHallFrame);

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
