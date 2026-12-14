import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeBank, type Bank } from "./bank";
import { makeBoard } from "./board";
import { makeCanoe, type Canoe } from "./canoe";
import { makeKeypad, type Keypad } from "./keypad";
import { JALUR_Z, type Plan } from "./plan";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import type { Target } from "./state";
import type { Labels, Spec } from "./types";

/**
 * Builds the river bank for one level: the scenery, the jalur, the bank of
 * clans (wide canvases only), the keypad and Sari's board. `place` lays
 * everything out by a plan (wide or tall canvas, text scale) and rebuilds the
 * pieces whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const board = makeBoard(palette);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);
  const showOther = !!spec.guest || spec.race?.rival !== undefined;

  const layer = {
    plan: null as Plan | null,
    canoe: null as Canoe | null,
    bank: null as Bank | null,
    keypad: null as Keypad | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const place = (plan: Plan) => {
    [layer.canoe?.group, layer.bank?.group, layer.keypad?.group, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const canoe = makeCanoe(plan, palette, labels);
    const bank = plan.bank ? makeBank(spec.table.rows, spec.table.cols, plan, palette, labels) : null;
    const keypad = makeKeypad(plan, palette, labels);
    const scenery = buildScenery(plan.scenery, palette, showOther);
    site.add(scenery.group, canoe.group, keypad.group);
    if (bank) site.add(bank.group);
    board.place(plan, site);
    Object.assign(layer, { plan, canoe, bank, keypad, scenery });
  };

  /** Where a target stands (site frame), for the hover ring and floating text. */
  const where = (t: Target): THREE.Vector3 | null => {
    const plan = layer.plan;
    if (!plan) return null;
    if (t.slot !== undefined) return new THREE.Vector3(plan.slotX(t.slot), 0.4, JALUR_Z + 0.65);
    if (t.cell !== undefined) return layer.bank?.byId.get(t.cell)?.group.position.clone() ?? null;
    if (t.key !== undefined) return layer.keypad?.byId.get(t.key)?.group.position.clone() ?? null;
    if (t.button) return new THREE.Vector3((t.button === "prev" ? -1 : 1) * plan.pageX, 0.3, JALUR_Z + 0.6);
    return null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  /** `travel`: distance rowed; `beat`: rowing pace 0 … 1; `lead`: rival course minus ours. */
  const tick = (dt: number, elapsed: number, travel: number, beat: number, lead: number | null) => {
    layer.scenery?.tick(elapsed, travel, lead);
    layer.canoe?.tick(elapsed, beat);
    layer.bank?.tick(elapsed);
    layer.keypad?.tick(dt);
    board.tick(dt, elapsed);
  };

  return { site, board, hover, layer, palette, where, world, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
