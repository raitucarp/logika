import * as THREE from "three";
import { makeMarker, makeRisoMaterial } from "../engine";
import type { IsoStage } from "../engine";
import { DECK, SIZE, type Plan } from "./plan";
import { makePlaques, type Plaques } from "./plaques";
import { makeBankRow, type BankRow } from "./raft";
import { buildScenery } from "./scenery";
import { dropObject, label } from "./sprites";
import { fill, plaquesOf } from "./text";
import type { BankId, Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Builds the river for one level: the scenery, both bank rows (raft, record,
 * side line, goal sign), the bank signs, the rope that shows whether the two
 * rafts are in step, and the plaques of the current phase. `place` lays it
 * all out by a plan (text scale) and rebuilds; `showPhase` swaps the plaques.
 */

export const SITE_TURN = Math.PI / 4;

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.55);
  hover.visible = false;
  site.add(hover);

  const layer = {
    plan: null as Plan | null,
    phase: 0,
    rows: null as Record<BankId, BankRow> | null,
    plaques: null as Plaques | null,
    rest: null as THREE.Group | null,
    rope: null as THREE.Mesh | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
  };

  const showPhase = (i: number) => {
    layer.phase = i;
    if (layer.plaques) dropObject(layer.plaques.group);
    layer.plaques = null;
    const plan = layer.plan;
    if (!plan) return;
    const plaques = makePlaques(plaquesOf(labels, spec, i), plan.plaques[i] ?? [], plan, palette);
    site.add(plaques.group);
    layer.plaques = plaques;
  };

  const bankSigns = (plan: Plan) => {
    const group = new THREE.Group();
    const signs = [
      { bank: "ilir" as BankId, at: plan.signI, border: palette.soga },
      { bank: "ulu" as BankId, at: plan.signU, border: palette.nila },
    ].map((s) => {
      const text = fill(labels.bankSign, { bank: labels.bank[s.bank], set: labels.buildSet[spec[s.bank].build] });
      const sprite = label(text, { color: palette.ink, background: palette.paper, border: s.border, size: SIZE.bank });
      sprite.scale.multiplyScalar(plan.k);
      sprite.position.set(0, s.at.y, s.at.z);
      return sprite;
    });
    return addAll(group, ...signs);
  };

  const makeRope = (plan: Plan) => {
    const z0 = plan.zI + DECK.d / 2;
    const z1 = plan.zU - DECK.d / 2;
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, z1 - z0, 8), makeRisoMaterial({ color: palette.sage, halftone: 0.2 }));
    rope.rotation.x = Math.PI / 2;
    rope.position.set(0, 0.75, (z0 + z1) / 2);
    rope.userData.noFrame = true;
    return rope;
  };

  const place = (plan: Plan) => {
    [layer.rows?.ilir.row, layer.rows?.ulu.row, layer.rest, layer.rope, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const rows = { ilir: makeBankRow("ilir", plan, palette), ulu: makeBankRow("ulu", plan, palette) };
    const rest = bankSigns(plan);
    const rope = makeRope(plan);
    const scenery = buildScenery(plan.scenery, palette);
    addAll(site, scenery.group, rows.ilir.row, rows.ulu.row, rest, rope);
    Object.assign(layer, { plan, rows, rest, rope, scenery });
    showPhase(layer.phase);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  /** Where a raft floats (site frame). */
  const raftAt = (bank: BankId) => new THREE.Vector3(0, 0, bank === "ilir" ? (layer.plan?.zI ?? 0) : (layer.plan?.zU ?? 0));

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.rows?.ilir.tick(dt, elapsed);
    layer.rows?.ulu.tick(dt, elapsed);
    layer.plaques?.tick(dt);
  };

  return { site, hover, layer, palette, place, showPhase, world, raftAt, tick };
}

export type Scene = ReturnType<typeof buildScene>;
