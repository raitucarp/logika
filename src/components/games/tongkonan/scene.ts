import * as THREE from "three";
import { map } from "lodash-es";
import type { IsoStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeFloorZone, type FloorZone } from "./floor";
import { makePanels } from "./panels";
import { SIZE, type FloorPlan, type Plan, type RulerPlan } from "./plan";
import { makePlaques, type PlaqueItem, type Plaques } from "./plaques";
import { makeRulerZone, type RulerZone } from "./ruler";
import { buildScenery } from "./scenery";
import { dropObject, measure } from "./sprites";
import { createTextures } from "./textures";
import type { Labels } from "./types";

/**
 * Builds the yard for one level: the scenery, the floor zone (floor, signs,
 * the two panels) or the ruler zone, and the plaques of the current step.
 * `place` lays a zone out by a plan (text scale, canvas shape) and rebuilds
 * the pieces whose sizes follow it; `showPlaques` swaps the plaques when
 * the step (or its phase) changes.
 */

export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsoStage, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const textures = createTextures();
  const panels = makePanels(palette, textures);
  site.add(panels.group);

  const layer = {
    plan: null as Plan | null,
    floor: null as FloorZone | null,
    ruler: null as RulerZone | null,
    plaques: null as Plaques | null,
    plaqueKey: "",
    items: [] as PlaqueItem[],
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const showPlaques = (items: PlaqueItem[], force = false) => {
    const key = map(items, (it) => `${it.id}=${it.text}`).join("|");
    if (key === layer.plaqueKey && !force) return;
    layer.plaqueKey = key;
    layer.items = items;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    const plan = layer.plan;
    if (!plan || items.length === 0) return;
    const spots = plan.plaqueSpots(map(items, (it) => measure(it.text, SIZE.plaque)));
    const plaques = makePlaques(items, spots, plan.k, plan.plaqueH, palette);
    site.add(plaques.group);
    layer.plaques = plaques;
  };

  const place = (plan: Plan) => {
    [layer.floor?.group, layer.ruler?.group, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const floor = plan.zone === "floor" ? makeFloorZone(plan as FloorPlan, palette, textures) : null;
    const ruler = plan.zone === "ruler" ? makeRulerZone(plan as RulerPlan, palette, labels.dots) : null;
    const scenery = buildScenery(plan.box, palette);
    addAll(site, scenery.group, floor?.group, ruler?.group);
    panels.group.visible = plan.zone === "floor";
    Object.assign(layer, { plan, floor, ruler, scenery });
    showPlaques(layer.items, true);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());
  /** A world point in the site frame. */
  const local = (p: THREE.Vector3) => site.worldToLocal(p.clone());

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.plaques?.tick(dt);
    panels.tick(dt);
  };

  return { site, layer, palette, panels, textures, place, showPlaques, world, local, tick };
}

export type Scene = ReturnType<typeof buildScene>;
