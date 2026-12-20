import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeDesk } from "./desk";
import { type Plan } from "./plan";
import { RACK_Z } from "./plan-sizes";
import { makeRack, type Rack } from "./rack";
import { trayRows } from "./rules";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { makeTray, type Tray } from "./tray";
import type { Labels, Specification } from "./types";
import type { Target } from "./state";

/**
 * Builds the herb shop for one level: the scenery, the long rack, the tray
 * and the order board. `place` lays everything out by a plan (wide or tall
 * canvas, text scale) and rebuilds the rack and tray, whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

interface LayerState {
  plan: Plan | null;
  rack: Rack | null;
  tray: Tray | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

const dropSceneGroup = (group: THREE.Group | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const rows = specification.tray ? trayRows(specification.tray) : [];
  const desk = makeDesk(labels, palette);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);

  const layer: LayerState = {
    plan: null,
    rack: null,
    tray: null,
    scenery: null,
  };

  const place = (plan: Plan) => {
    [layer.rack?.group, layer.tray?.group, layer.scenery?.group].forEach(dropSceneGroup);
    const rack = makeRack(plan, palette, labels);
    const tray = specification.tray ? makeTray(specification.tray, rows, plan, palette, labels) : null;
    const scenery = buildScenery(plan.scenery, palette);
    site.add(scenery.group, rack.group);
    if (tray) site.add(tray.group);
    desk.place(plan, site);
    Object.assign(layer, { plan, rack, tray, scenery });
  };

  /** Where a target stands (site frame), for the hover ring and floating text. */
  const where = ({ slot, cell, button }: Target): THREE.Vector3 | null => {
    const { plan } = layer;
    if (!plan) return null;
    if (slot !== undefined) return new THREE.Vector3(plan.slotX(slot), 0, RACK_Z + 0.75);
    if (cell !== undefined) return layer.tray?.byId.get(cell)?.group.position.clone() ?? null;
    if (button === "aman") return plan.aman.clone();
    if (button) return new THREE.Vector3((button === "prev" ? -1 : 1) * plan.pageX, 0, RACK_Z + 0.6);
    return null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    desk.tick(deltaSeconds, elapsed);
  };

  return { site, desk, hover, layer, rows, palette, where, world, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
