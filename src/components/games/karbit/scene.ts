import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeBoard } from "./board";
import { makeCannon, makeGhost, type Cannon } from "./cannon";
import { createSmoke } from "./fx";
import { makeGrid, type Grid } from "./grid";
import { makeIman } from "./people";
import type { Plan } from "./plan";
import { buildScenery } from "./scenery";
import { dropObject, scaleText } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * Builds the riverbank for one level: scenery, the cannon row with its
 * faded continuation, Kak Ros' board, Iman's firing sheet with planks, Iman
 * and the beat ring. `place` lays everything out by a plan (wide or tall
 * canvas, text scale) and rebuilds the pieces whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

interface LayerState {
  plan: Plan | null;
  cannons: Cannon[];
  ghost: THREE.Group | null;
  grid: Grid | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, maxPlanks: number) {
  const { dotsSign } = labels;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const start = spec.start ?? 1;
  const board = makeBoard(palette, maxPlanks);
  const iman = makeIman(palette);
  const cursor = makeMarker(palette.nila, 0.5);
  const hover = makeMarker(palette.ink, 0.6);
  hover.visible = false;
  site.add(iman.group, cursor, hover);
  const smoke = createSmoke(root);

  const layer: LayerState = {
    plan: null,
    cannons: [],
    ghost: null,
    grid: null,
    scenery: null,
  };

  const place = (plan: Plan) => {
    [layer.ghost, layer.grid?.group, layer.scenery?.group, ...map(layer.cannons, "group")].forEach((group) => group && dropObject(group));
    const cannons = map(range(plan.w), (index) => makeCannon(index, plan, palette));
    const ghost = makeGhost(palette, plan, dotsSign);
    const grid = makeGrid(plan, palette, dotsSign);
    const scenery = buildScenery(plan, palette);
    site.add(scenery.group, ghost, grid.group, ...map(cannons, "group"));
    [ghost, ...map(cannons, "group")].forEach((group) => scaleText(group, plan.k));
    grid.setColumns(start);
    cannons.forEach(({ setNumber }, index) => setNumber(String(start + index), false));
    board.place(plan, site);
    Object.assign(layer, { plan, cannons, ghost, grid, scenery });
  };

  /** Where Iman stands at beat b: he reaches cannon i at the middle of beat i, and walks in at half pace (rest: beat −2). */
  const walkX = (b: number) => (layer.plan ? layer.plan.slotX((b < 0 ? b / 2 : b) - 0.5) : 0);

  const setWalk = (b: number, step: number) => {
    const { plan } = layer;
    if (!plan) return;
    iman.group.position.set(walkX(b), Math.abs(Math.sin(step * Math.PI)) * 0.05, plan.imanZ);
    iman.group.scale.setScalar(0.8 * plan.cg);
    const i = Math.floor(b);
    cursor.visible = i >= 0 && i < plan.w;
    cursor.position.set(plan.slotX(i), 0.03, plan.imanZ - 0.42 * plan.cg);
    cursor.scale.setScalar(plan.cg);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    smoke.tick(deltaSeconds);
    iman.flame.scale.setScalar(1 + Math.sin(elapsed * 11) * 0.18);
  };

  return { site, board, iman, cursor, hover, smoke, layer, palette, place, setWalk, world, tick };
}

export type Scene = ReturnType<typeof buildScene>;
