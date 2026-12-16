import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeBoat, type Boat } from "./boat";
import { makeDesk, type Desk } from "./desk";
import type { Plan } from "./plan";
import { makePlaques, type Plaques } from "./plaques";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { boatOf, cargoTexts, plaquesOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the beach for one level: the scenery, the boat of the current
 * check, Indah's table and the planks of the current check. `place` lays
 * everything out by a plan (arrangement, text scale); `showStep` swaps the
 * planks, and the boat when the check belongs to another boat.
 */

export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.42);
  hover.visible = false;
  site.add(hover);

  const layer = {
    plan: null as Plan | null,
    step: 0,
    boatIndex: -1,
    boat: null as Boat | null,
    desk: null as Desk | null,
    plaques: null as Plaques | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const showBoat = (index: number) => {
    const plan = layer.plan;
    if (!plan || (index === layer.boatIndex && layer.boat)) return;
    if (layer.boat) dropObject(layer.boat.group);
    const boat = spec.boats[index] ?? spec.boats[0];
    layer.boat = makeBoat(boat, cargoTexts(labels, boat), plan, palette);
    layer.boatIndex = index;
    site.add(layer.boat.group);
  };

  const showStep = (i: number) => {
    layer.step = i;
    const plan = layer.plan;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    if (!plan) return;
    const step = spec.steps[i] ?? spec.steps[0];
    showBoat(step.boat ?? 0);
    layer.plaques = makePlaques(plaquesOf(labels, step), plan.plaques[i] ?? [], plan, palette);
    site.add(layer.plaques.group);
  };

  const place = (plan: Plan) => {
    [layer.boat?.group, layer.desk?.group, layer.scenery?.group].forEach((g) => g && dropObject(g));
    Object.assign(layer, { plan, boat: null, boatIndex: -1 });
    layer.scenery = buildScenery(plan.scenery, palette);
    layer.desk = makeDesk(plan, palette);
    site.add(layer.scenery.group, layer.desk.group);
    showStep(layer.step);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.boat?.tick(elapsed);
    layer.desk?.tick(elapsed);
    layer.plaques?.tick(dt);
  };

  return { site, hover, layer, palette, place, showStep, world, tick, boatOf: () => boatOf(spec, spec.steps[layer.step] ?? spec.steps[0]) };
}

export type Scene = ReturnType<typeof buildScene>;
