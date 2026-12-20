import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeBoat, type Boat } from "./boat";
import { makeDesk, type Desk } from "./desk";
import type { Plan } from "./plan";
import { makePlaques, type Plaques } from "./plaques";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { boatOf, cargoTexts, plaquesOf } from "./text";
import type { Labels, Specification } from "./types";

/**
 * Builds the beach for one level: the scenery, the boat of the current
 * check, Indah's table and the planks of the current check. `place` lays
 * everything out by a plan (arrangement, text scale); `showStep` swaps the
 * planks, and the boat when the check belongs to another boat.
 */

export const SITE_TURN = Math.PI / 4;

interface LayerState {
  plan: Plan | null;
  step: number;
  boatIndex: number;
  boat: Boat | null;
  desk: Desk | null;
  plaques: Plaques | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

const dropLayerGroup = (group: THREE.Group | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { boats, steps } = specification;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.42);
  hover.visible = false;
  site.add(hover);

  const layer: LayerState = {
    plan: null,
    step: 0,
    boatIndex: -1,
    boat: null,
    desk: null,
    plaques: null,
    scenery: null,
  };

  const showBoat = (index: number) => {
    const { plan } = layer;
    if (!plan || (index === layer.boatIndex && layer.boat)) return;
    if (layer.boat) dropObject(layer.boat.group);
    const boat = boats[index] ?? boats[0];
    layer.boat = makeBoat(boat, cargoTexts(labels, boat), plan, palette);
    layer.boatIndex = index;
    site.add(layer.boat.group);
  };

  const showStep = (index: number) => {
    layer.step = index;
    const { plan } = layer;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    if (!plan) return;
    const step = steps[index] ?? steps[0];
    showBoat(step.boat ?? 0);
    layer.plaques = makePlaques(plaquesOf(labels, step), plan.plaques[index] ?? [], plan, palette);
    site.add(layer.plaques.group);
  };

  const place = (plan: Plan) => {
    [layer.boat?.group, layer.desk?.group, layer.scenery?.group].forEach(dropLayerGroup);
    Object.assign(layer, { plan, boat: null, boatIndex: -1 });
    layer.scenery = buildScenery(plan.scenery, palette);
    layer.desk = makeDesk(plan, palette);
    site.add(layer.scenery.group, layer.desk.group);
    showStep(layer.step);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.boat?.tick(elapsed);
    layer.desk?.tick(elapsed);
    layer.plaques?.tick(deltaSeconds);
  };

  return {
    site,
    hover,
    layer,
    palette,
    place,
    showStep,
    world,
    tick,
    boatOf: () => boatOf(specification, steps[layer.step] ?? steps[0]),
  };
}

export type Scene = ReturnType<typeof buildScene>;
