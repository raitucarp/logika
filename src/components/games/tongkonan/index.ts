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
import { FLOOR, type FloorPlan } from "./plan";
import type { Corner } from "./rules";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import { cornerAt } from "./view-floor";
import type { Labels, Spec } from "./types";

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
export const tongkonanGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });

  const floorAt = (c: Corner | null) => {
    const at = c === null ? { x: 0, z: 0 } : cornerAt(c, (FLOOR * state.claim.n) / state.claim.m);
    return new THREE.Vector3(at.x, 0.3, at.z);
  };
  const waitAt = () => {
    const plan = scene.layer.plan;
    const w = plan?.zone === "floor" ? (plan as FloorPlan).wait : { x: 0, z: 0 };
    return new THREE.Vector3(w.x, 0.3, w.z);
  };
  const markAt = (id: string) => scene.layer.ruler?.marks.get(id)?.group.position.clone().setY(0.9) ?? null;

  const laying = createLaying(labels, state, flow, scene.panels, floorAt);
  const descent = createDescent(labels, state, flow, scene, tween, () => view.sync(state, true), floorAt);
  const pairing = createPairing(labels, state, flow, tween, floorAt, waitAt);
  const marks = createMarks(labels, state, flow, tween, markAt);
  const onHover = () => view.sync(state);
  const actions = createActions({ labels, state, flow, scene, laying, descent, pairing, marks, onHover });
  const input = createInput({ stage, scene, state, actions, onHover });
  const layout = createLayout(stage, spec, labels, state, (plan) => {
    scene.place(plan);
    view.sync(state, true);
  });

  flow.openStep(0);
  layout.fit();

  const stopTick = stage.onFrame((dt, elapsed) => {
    layout.fit();
    view.tick(state);
    scene.tick(dt, elapsed);
  });

  return {
    dispose: () => {
      life.alive = false;
      stopTick();
      tween.dispose();
      scene.textures.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
