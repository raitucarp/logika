import * as THREE from "three";
import { map } from "lodash-es";
import type { IsoStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeFloorZone, type FloorZone } from "./floor";
import { makePanels } from "./panels";
import { SIZE, type Plan } from "./plan";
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

interface LayerState {
  plan: Plan | null;
  floor: FloorZone | null;
  ruler: RulerZone | null;
  plaques: Plaques | null;
  plaqueKey: string;
  items: PlaqueItem[];
  scenery: ReturnType<typeof buildScenery> | null;
}

export function buildScene(stage: IsoStage, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const textures = createTextures();
  const panels = makePanels(palette, textures);
  site.add(panels.group);

  const layer: LayerState = {
    plan: null,
    floor: null,
    ruler: null,
    plaques: null,
    plaqueKey: "",
    items: [],
    scenery: null,
  };

  const showPlaques = (items: PlaqueItem[], isForced = false) => {
    const key = map(items, ({ id, text }) => `${id}=${text}`).join("|");
    if (key === layer.plaqueKey && !isForced) return;
    layer.plaqueKey = key;
    layer.items = items;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    const { plan } = layer;
    if (!plan || items.length === 0) return;
    const spots = plan.plaqueSpots(map(items, ({ text }) => measure(text, SIZE.plaque)));
    const plaques = makePlaques(items, spots, plan.k, plan.plaqueH, palette);
    site.add(plaques.group);
    layer.plaques = plaques;
  };

  const place = (plan: Plan) => {
    [layer.floor?.group, layer.ruler?.group, layer.scenery?.group].forEach((group) => group && dropObject(group));
    const floor = plan.zone === "floor" ? makeFloorZone(plan, palette, textures) : null;
    const ruler = plan.zone === "ruler" ? makeRulerZone(plan, palette, labels.dots) : null;
    const scenery = buildScenery(plan.box, palette);
    addAll(site, scenery.group, floor?.group, ruler?.group);
    panels.group.visible = plan.zone === "floor";
    Object.assign(layer, { plan, floor, ruler, scenery });
    showPlaques(layer.items, true);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());
  /** A world point in the site frame. */
  const local = (point: THREE.Vector3) => site.worldToLocal(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.plaques?.tick(deltaSeconds);
    panels.tick(deltaSeconds);
  };

  return { site, layer, palette, panels, textures, place, showPlaques, world, local, tick };
}

export type Scene = ReturnType<typeof buildScene>;
