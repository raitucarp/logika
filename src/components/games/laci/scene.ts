import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeDesk } from "./desk";
import { RACK_Z, type Plan } from "./plan";
import { makeRack, type Rack } from "./rack";
import { trayRows } from "./rules";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { makeTray, type Tray } from "./tray";
import type { Labels, Spec } from "./types";
import type { Target } from "./state";

/**
 * Builds the herb shop for one level: the scenery, the long rack, the tray
 * and the order board. `place` lays everything out by a plan (wide or tall
 * canvas, text scale) and rebuilds the rack and tray, whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const rows = spec.tray ? trayRows(spec.tray) : [];
  const desk = makeDesk(labels, palette);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);

  const layer = {
    plan: null as Plan | null,
    rack: null as Rack | null,
    tray: null as Tray | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const place = (plan: Plan) => {
    [layer.rack?.group, layer.tray?.group, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const rack = makeRack(plan, palette, labels);
    const tray = spec.tray ? makeTray(spec.tray, rows, plan, palette, labels) : null;
    const scenery = buildScenery(plan.scenery, palette);
    site.add(scenery.group, rack.group);
    if (tray) site.add(tray.group);
    desk.place(plan, site);
    Object.assign(layer, { plan, rack, tray, scenery });
  };

  /** Where a target stands (site frame), for the hover ring and floating text. */
  const where = (t: Target): THREE.Vector3 | null => {
    const plan = layer.plan;
    if (!plan) return null;
    if (t.slot !== undefined) return new THREE.Vector3(plan.slotX(t.slot), 0, RACK_Z + 0.75);
    if (t.cell !== undefined) return layer.tray?.byId.get(t.cell)?.group.position.clone() ?? null;
    if (t.button === "aman") return plan.aman.clone();
    if (t.button) return new THREE.Vector3((t.button === "prev" ? -1 : 1) * plan.pageX, 0, RACK_Z + 0.6);
    return null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    desk.tick(dt, elapsed);
  };

  return { site, desk, hover, layer, rows, palette, where, world, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
