import * as THREE from "three";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createDescent } from "./descend";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLaying } from "./lay";
import { createLayout } from "./layout";
import { createMarks } from "./marks";
import { createPairing } from "./parity";
import { FLOOR } from "./plan-sizes";
import type { Corner } from "./rules";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import { cornerAt } from "./view-floor";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Diagonal Tongkonan Toraja": a dissection and measuring puzzle in a
 * carpenters' yard in Toraja. Ambe Tandi claims the diagonal of a unit
 * panel is a fraction m/n; the player lays two n×n carved panels in
 * opposite corners of an m×m floor and compares the overlap with the two
 * bare corners (Tennenbaum's proof that √2 is not a fraction), cuts the
 * overlap into a new floor and a bare corner into a new panel down to the
 * smallest floor (the descent), and pairs tiles to show that floor and
 * panel would both be even (the parity proof). On the bamboo ruler the
 * player pegs fraction marks below and above √2, hunts the smallest mark
 * above it while Ne' Lai always finds a smaller one (no least upper bound
 * among fractions), sees a set whose least upper bound is a fraction, and
 * plants the gold peg of the real line in the gap (completeness). Stars come
 * from mistakes, measuring cuts beyond need, and wasted moves.
 */
export const tongkonanGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });

  const floorAt = (corner: Corner | null) => {
    const at =
      corner === null ? { x: 0, z: 0 } : cornerAt(corner, (FLOOR * state.claim.panelSide) / state.claim.floorSide);
    return new THREE.Vector3(at.x, 0.3, at.z);
  };
  const waitAt = () => {
    const { plan } = scene.layer;
    const waitSpot = plan?.zone === "floor" ? plan.wait : { x: 0, z: 0 };
    return new THREE.Vector3(waitSpot.x, 0.3, waitSpot.z);
  };
  const markAt = (id: string) => scene.layer.ruler?.marks.get(id)?.group.position.clone().setY(0.9) ?? null;

  const laying = createLaying(labels, state, flow, scene.panels, floorAt);
  const synchronizeView = () => view.synchronize(state, true);
  const descent = createDescent(labels, state, flow, scene, tween, synchronizeView, floorAt);
  const pairing = createPairing(labels, state, flow, tween, floorAt, waitAt);
  const marks = createMarks(labels, state, flow, tween, markAt);
  const onHover = () => view.synchronize(state);
  const actions = createActions({ labels, state, flow, scene, laying, descent, pairing, marks, onHover });
  const input = createInput({ stage, scene, state, actions, onHover });
  const applyPlan = (plan: Plan) => {
    scene.place(plan);
    view.synchronize(state, true);
  };
  const layout = createLayout(stage, specification, labels, state, applyPlan);

  flow.openStep(0);
  layout.fit();
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    view.tick(state);
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
      scene.textures.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
