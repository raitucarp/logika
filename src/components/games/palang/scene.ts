import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBeamMaterial, makeBlock, makeMarker, makePulseMaterial } from "../engine";
import type { IsoStage } from "../engine";
import { makeHeader } from "./houses";
import type { Plan } from "./plan";
import { makePlaques } from "./plaques";
import { makeRow, type Row } from "./rows";
import { buildScenery } from "./scenery";
import { dropObject, scaleText } from "./sprites";
import type { Target } from "./state";
import type { Labels } from "./types";

/**
 * Builds the kampung square for one level: the scenery, the little houses
 * over the columns, the list rows, the faded row of the endless kampung,
 * the row of Ā (or D), gold plates under the diagonal (house x on its own
 * list), the glowing lane that ties g(x) at x to Ā at x, and the plaques.
 * `place` lays everything out by a plan and rebuilds what follows its size.
 */

export const SITE_TURN = Math.PI / 4;

function makeBoard(plan: Plan, labels: Labels, stage: IsoStage, plaqueCount: number) {
  const { palette } = stage;
  const group = new THREE.Group();
  const header = makeHeader(plan, palette, labels.corner, labels.tail);
  const rows = map(range(plan.N), (i) => makeRow(i, plan.rowZ(i), plan, palette, labels.tail));
  const ghost = makeRow(-2, plan.ghostZ, plan, palette, labels.tail);
  ghost.group.visible = plan.endless;
  const counter = makeRow(-1, plan.counterZ, plan, palette, labels.tail);
  const plates = map(range(plan.N), (i) => {
    const plate = makeBlock(plan.cw * 0.94, 0.03, plan.rd * 0.7, { color: "#e7c66f", halftone: 0.2 }, 0.03);
    plate.position.set(plan.cellX(i), -0.02, plan.rowZ(i));
    return plate;
  });
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(plan.cw * 0.9, 1), makePulseMaterial(palette.gold));
  lane.rotation.x = -Math.PI / 2;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(plan.cw * 0.4, plan.cw * 0.4, 1.5, 20, 1, true), makeBeamMaterial(palette.gold));
  const plaques = makePlaques(plaqueCount, plan, palette);
  group.add(header.group, ...plates, lane, beam, ...map([...rows, ghost, counter], "group"), plaques.group);
  scaleText(group, plan.k);
  return {
    group,
    header,
    rows,
    ghost,
    counter,
    plaques,
    plates,
    /** The glowing lane from g(x) at x down to Ā at x (null: none). */
    setLane: (x: number | null) => {
      lane.visible = beam.visible = x !== null;
      if (x === null) return;
      const z0 = plan.rowZ(x);
      lane.scale.y = plan.counterZ - z0;
      lane.position.set(plan.cellX(x), 0.012, (plan.counterZ + z0) / 2);
      beam.position.set(plan.cellX(x), 0.75, z0);
    },
    /** Rows of lists shown (the trap shows only D). */
    setRows: (on: boolean) => {
      rows.forEach((r) => (r.group.visible = on));
      plates.forEach((p) => (p.visible = on));
      ghost.group.visible = on && plan.endless;
    },
  };
}

export type Board = ReturnType<typeof makeBoard>;

export function buildScene(stage: IsoStage, labels: Labels, plaqueCount: number) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);
  const layer = { plan: null as Plan | null, board: null as Board | null, scenery: null as ReturnType<typeof buildScenery> | null };

  const place = (plan: Plan) => {
    [layer.board?.group, layer.scenery?.group].forEach((g) => g && dropObject(g));
    const board = makeBoard(plan, labels, stage, plaqueCount);
    const scenery = buildScenery(plan.scenery, palette);
    site.add(scenery.group, board.group);
    Object.assign(layer, { plan, board, scenery });
  };

  /** A cell's place: list rows 0 … N − 1, −1 for Ā / D. */
  const cellAt = (r: number, j = 0): THREE.Vector3 => {
    const plan = layer.plan;
    if (!plan) return new THREE.Vector3();
    return new THREE.Vector3(plan.cellX(j), 0.4, r < 0 ? plan.counterZ : plan.rowZ(r));
  };

  /** Where a target stands (site frame), for the hover ring. */
  const where = (t: Target): THREE.Vector3 | null => {
    const plan = layer.plan;
    if (!plan) return null;
    if (t.plaque !== undefined) return new THREE.Vector3(plan.plaqueX(t.plaque), 0, plan.plaqueZ(t.plaque));
    if (t.row !== undefined && t.col !== undefined) return cellAt(t.row, t.col).setY(0);
    return null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const rows = (): Row[] => layer.board?.rows ?? [];

  const tick = (elapsed: number) => layer.scenery?.tick(elapsed);

  return { site, hover, layer, palette, where, cellAt, world, rows, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
