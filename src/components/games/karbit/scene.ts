import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeBoard } from "./board";
import { makeCannon, makeGhost, type Cannon } from "./cannon";
import { createSmoke } from "./smoke-effects";
import { makeGrid, type Grid } from "./grid";
import { makeIman } from "./people";
import type { Plan } from "./plan";
import { buildScenery } from "./scenery";
import { dropObject, scaleText } from "./sprites";
import type { Labels, Specification } from "./types";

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

const dropLayerGroup = (group: THREE.Group | null | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels, maxPlanks: number) {
  const { dotsSign } = labels;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const start = specification.start ?? 1;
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
    [layer.ghost, layer.grid?.group, layer.scenery?.group, ...map(layer.cannons, "group")].forEach(dropLayerGroup);
    const createCannon = (index: number) => makeCannon(index, plan, palette);
    const cannons = map(range(plan.cannonCount), createCannon);
    const ghost = makeGhost(palette, plan, dotsSign);
    const grid = makeGrid(plan, palette, dotsSign);
    const scenery = buildScenery(plan, palette);
    site.add(scenery.group, ghost, grid.group, ...map(cannons, "group"));
    const scaleTextForPlace = (group: THREE.Group) => scaleText(group, plan.textScale);
    [ghost, ...map(cannons, "group")].forEach(scaleTextForPlace);
    grid.setColumns(start);
    const setNumberForPlace = ({ setNumber }: Cannon, index: number) => setNumber(String(start + index), false);
    cannons.forEach(setNumberForPlace);
    board.place(plan, site);
    Object.assign(layer, { plan, cannons, ghost, grid, scenery });
  };

  /** Where Iman stands at beat b: he reaches cannon i at the middle of beat i, and walks in at half pace (rest: beat −2). */
  const walkX = (beat: number) => (layer.plan ? layer.plan.slotX((beat < 0 ? beat / 2 : beat) - 0.5) : 0);

  const setWalk = (beat: number, step: number) => {
    const { plan } = layer;
    if (!plan) return;
    iman.group.position.set(walkX(beat), Math.abs(Math.sin(step * Math.PI)) * 0.05, plan.imanZ);
    iman.group.scale.setScalar(0.8 * plan.cannonScale);
    const index = Math.floor(beat);
    cursor.visible = index >= 0 && index < plan.cannonCount;
    cursor.position.set(plan.slotX(index), 0.03, plan.imanZ - 0.42 * plan.cannonScale);
    cursor.scale.setScalar(plan.cannonScale);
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
