import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeBank, type Bank } from "./bank";
import { makeBoard } from "./board";
import { makeCanoe, type Canoe } from "./canoe";
import { makeKeypad, type Keypad } from "./keypad";
import { type Plan } from "./plan";
import { JALUR_Z } from "./plan-sizes";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import type { Target } from "./session-types";
import type { Labels, Specification } from "./types";

/**
 * Builds the river bank for one level: the scenery, the jalur, the bank of
 * clans (wide canvases only), the keypad and Sari's board. `place` lays
 * everything out by a plan (wide or tall canvas, text scale) and rebuilds the
 * pieces whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

interface LayerState {
  plan: Plan | null;
  canoe: Canoe | null;
  bank: Bank | null;
  keypad: Keypad | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

const dropLayerGroup = (group: THREE.Group | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { guest, race, table } = specification;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const board = makeBoard(palette);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);
  const shouldShowOther = !!guest || race?.rival !== undefined;

  const layer: LayerState = {
    plan: null,
    canoe: null,
    bank: null,
    keypad: null,
    scenery: null,
  };

  const place = (plan: Plan) => {
    [layer.canoe?.group, layer.bank?.group, layer.keypad?.group, layer.scenery?.group].forEach(dropLayerGroup);
    const canoe = makeCanoe(plan, palette, labels);
    const bank = plan.isBank ? makeBank(table.rows, table.columns, plan, palette, labels) : null;
    const keypad = makeKeypad(plan, palette, labels);
    const scenery = buildScenery(plan.scenery, palette, shouldShowOther);
    site.add(scenery.group, canoe.group, keypad.group);
    if (bank) site.add(bank.group);
    board.place(plan, site);
    Object.assign(layer, { plan, canoe, bank, keypad, scenery });
  };

  /** Where a target stands (site frame), for the hover ring and floating text. */
  const where = ({ slot, cell, key, button }: Target): THREE.Vector3 | null => {
    const { plan } = layer;
    if (!plan) return null;
    if (slot !== undefined) return new THREE.Vector3(plan.slotX(slot), 0.4, JALUR_Z + 0.65);
    if (cell !== undefined) return layer.bank?.byId.get(cell)?.group.position.clone() ?? null;
    if (key !== undefined) return layer.keypad?.byId.get(key)?.group.position.clone() ?? null;
    if (button) return new THREE.Vector3((button === "prev" ? -1 : 1) * plan.pageX, 0.3, JALUR_Z + 0.6);
    return null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  /** `travel`: distance rowed; `beat`: rowing pace 0 … 1; `lead`: rival course minus ours. */
  const tick = (deltaSeconds: number, elapsed: number, travel: number, beat: number, lead: number | null) => {
    layer.scenery?.tick(elapsed, travel, lead);
    layer.canoe?.tick(elapsed, beat);
    layer.bank?.tick(elapsed);
    layer.keypad?.tick(deltaSeconds);
    board.tick(deltaSeconds, elapsed);
  };

  return { site, board, hover, layer, palette, where, world, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
