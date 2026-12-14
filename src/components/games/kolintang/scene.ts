import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBeamMaterial, makeBlock, makeMarker, makePulseMaterial } from "../engine";
import type { IsoStage } from "../engine";
import { HEAD_Y, SIZE, type Plan } from "./plan";
import { makePlaques } from "./plaques";
import { makeRow, type Row } from "./rows";
import { buildScenery } from "./scenery";
import { dropObject, label, retext, scaleText } from "./sprites";
import type { Target } from "./state";
import type { Labels } from "./types";

/**
 * Builds the kolintang stage for one level: the scenery, the header of
 * positions, Rio's card rows, the faded row (the book goes on), the
 * counter-card, the diagonal plates, the glowing lane of the current duel
 * and the plaques. `place` lays everything out by a plan and rebuilds the
 * pieces whose sizes follow it.
 */

export const SITE_TURN = Math.PI / 4;

function makeBoard(plan: Plan, labels: Labels, stage: IsoStage, plaqueCount: number) {
  const { palette } = stage;
  const group = new THREE.Group();
  const headStyle = { color: palette.nila, size: SIZE.head };
  const heads = map(range(plan.N), (j) => {
    const s = label(" ", headStyle);
    s.position.set(plan.cellX(j), HEAD_Y, 0);
    return s;
  });
  const corner = label(" ", { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.head });
  corner.position.set(plan.nameX, HEAD_Y, 0);
  const rows = map(range(plan.N), (i) => makeRow(plan.rowZ(i), plan, palette, labels.tail, false));
  const ghost = makeRow(plan.rowZ(plan.N), plan, palette, labels.tail, false);
  const counter = makeRow(plan.counterZ, plan, palette, labels.tail, true);
  const plates = map(range(plan.N), (i) => {
    const plate = makeBlock(plan.cw * 0.94, 0.03, plan.rd * 0.66, { color: "#9fc3c8", halftone: 0.2 }, 0.03);
    plate.position.set(plan.cellX(i), 0.0, plan.rowZ(i));
    return plate;
  });
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(plan.cw * 0.9, 1), makePulseMaterial(palette.gold));
  lane.rotation.x = -Math.PI / 2;
  lane.position.y = 0.015;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(plan.cw * 0.42, plan.cw * 0.42, 1.6, 20, 1, true), makeBeamMaterial(palette.gold));
  const plaques = makePlaques(plaqueCount, plan, palette);
  group.add(...heads, corner, ...plates, lane, beam, ...map([...rows, ghost, counter], "group"), plaques.group);
  scaleText(group, plan.k);
  const shown = { heads: "" };
  return {
    group,
    rows,
    ghost,
    counter,
    plaques,
    plates,
    setHeads: (start: number, size: number, corner0: string, hot: number | null) => {
      const key = `${start}|${size}|${corner0}|${hot}`;
      if (key === shown.heads) return;
      shown.heads = key;
      retext(corner, corner0, { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.head });
      heads.forEach((h, j) => {
        h.visible = j < size;
        plates[j].visible = j < size;
        const style = j === hot ? { color: palette.ink, background: palette.gold, size: SIZE.head } : headStyle;
        retext(h, String(start + j), style);
      });
    },
    /** The glowing lane from card i's diagonal bar down to the counter-card (null: none). */
    setLane: (i: number | null) => {
      lane.visible = beam.visible = i !== null;
      if (i === null) return;
      const z0 = plan.rowZ(i);
      lane.scale.y = plan.counterZ - z0;
      lane.position.set(plan.cellX(i), 0.015, (plan.counterZ + z0) / 2);
      beam.position.set(plan.cellX(i), 0.8, z0);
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

  /** Where a target stands (site frame), for the hover ring. */
  const where = (t: Target): THREE.Vector3 | null => {
    const plan = layer.plan;
    if (!plan) return null;
    if (t.plaque !== undefined) return new THREE.Vector3(plan.colX, 0, plan.plaqueZ(t.plaque));
    if (t.beat !== undefined) return new THREE.Vector3(plan.cellX(t.beat), 0, plan.counterZ);
    return null;
  };

  /** A row's place: card rows 0 … N − 1, −1 for the counter-card. */
  const rowAt = (r: number, j = 0): THREE.Vector3 => {
    const plan = layer.plan;
    if (!plan) return new THREE.Vector3();
    return new THREE.Vector3(plan.cellX(j), 0.4, r < 0 ? plan.counterZ : plan.rowZ(r));
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const rows = (): Row[] => layer.board?.rows ?? [];

  const tick = (elapsed: number) => layer.scenery?.tick(elapsed);

  return { site, hover, layer, palette, where, rowAt, world, rows, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
