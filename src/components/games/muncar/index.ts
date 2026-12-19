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
import type { Labels, Spec } from "./types";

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
export const muncarGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const hover = createHover(spec, labels, scene);
  const refresh = () => {
    view.sync(state);
    hover.sync(state);
  };
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const plan = () => scene.layer.plan;
  const act = createActions({ spec, labels, state, flow, view, tween, plan, alive });
  const checking = createChecking(stage, spec, labels, state, flow, plan);
  const input = createInput({ stage, labels, state, flow, scene, act, checking, onHover: () => hover.sync(state) });
  const layout = createLayout(stage, spec, labels, (p) => {
    scene.place(p);
    refresh();
  });

  layout.fit();
  flow.sync();
  if (spec.say) flow.toast(spec.say, "info");

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    view.tick(deltaSeconds, elapsed);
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
