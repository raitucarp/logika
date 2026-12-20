import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBeamMaterial, makeBlock, makeMarker, makePulseMaterial } from "../engine";
import type { IsometricStage } from "../engine";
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

function makeBoard(plan: Plan, labels: Labels, stage: IsometricStage, plaqueCount: number) {
  const { houseCount, rowZ, ghostZ, endless, counterZ, cellWidth, rowDepth, cellX } = plan;
  const { palette } = stage;
  const group = new THREE.Group();
  const header = makeHeader(plan, palette, labels.corner, labels.tail);
  const createRow = (index: number) => makeRow(index, rowZ(index), plan, palette, labels.tail);
  const rows = map(range(houseCount), createRow);
  const ghost = makeRow(-2, ghostZ, plan, palette, labels.tail);
  ghost.group.visible = endless;
  const counter = makeRow(-1, counterZ, plan, palette, labels.tail);
  const createPlate = (index: number) => {
    const plate = makeBlock(cellWidth * 0.94, 0.03, rowDepth * 0.7, { color: "#e7c66f", halftone: 0.2 }, 0.03);
    plate.position.set(cellX(index), -0.02, rowZ(index));
    return plate;
  };
  const plates = map(range(houseCount), createPlate);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(cellWidth * 0.9, 1), makePulseMaterial(palette.gold));
  lane.rotation.x = -Math.PI / 2;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(cellWidth * 0.4, cellWidth * 0.4, 1.5, 20, 1, true),
    makeBeamMaterial(palette.gold)
  );
  const plaques = makePlaques(plaqueCount, plan, palette);
  group.add(header.group, ...plates, lane, beam, ...map([...rows, ghost, counter], "group"), plaques.group);
  scaleText(group, plan.textScale);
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
      const z0 = rowZ(x);
      lane.scale.y = counterZ - z0;
      lane.position.set(cellX(x), 0.012, (counterZ + z0) / 2);
      beam.position.set(cellX(x), 0.75, z0);
    },
    /** Rows of lists shown (the trap shows only D). */
    setRows: (isOn: boolean) => {
      const setGroupVisible = ({ group }: Row) => (group.visible = isOn);
      rows.forEach(setGroupVisible);
      const setPlateVisible = (plate: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>) =>
        (plate.visible = isOn);
      plates.forEach(setPlateVisible);
      ghost.group.visible = isOn && endless;
    },
  };
}

export type Board = ReturnType<typeof makeBoard>;

interface LayerState {
  plan: Plan | null;
  board: Board | null;
  scenery: ReturnType<typeof buildScenery> | null;
}

const dropSceneGroup = (group: THREE.Group | undefined) => group && dropObject(group);

export function buildScene(stage: IsometricStage, labels: Labels, plaqueCount: number) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(hover);
  const layer: LayerState = { plan: null, board: null, scenery: null };

  const place = (plan: Plan) => {
    [layer.board?.group, layer.scenery?.group].forEach(dropSceneGroup);
    const board = makeBoard(plan, labels, stage, plaqueCount);
    const scenery = buildScenery(plan.scenery, palette);
    site.add(scenery.group, board.group);
    Object.assign(layer, { plan, board, scenery });
  };

  /** A cell's place: list rows 0 … N − 1, −1 for Ā / D. */
  const cellAt = (row: number, index = 0): THREE.Vector3 => {
    const { plan } = layer;
    if (!plan) return new THREE.Vector3();
    return new THREE.Vector3(plan.cellX(index), 0.4, row < 0 ? plan.counterZ : plan.rowZ(row));
  };

  /** Where a target stands (site frame), for the hover ring. */
  const where = (target: Target): THREE.Vector3 | null => {
    const { plaque, row } = target;
    const { plan } = layer;
    if (!plan) return null;
    if (plaque !== undefined) return new THREE.Vector3(plan.plaqueX(plaque), 0, plan.plaqueZ(plaque));
    if (row !== undefined && target.column !== undefined) return cellAt(row, target.column).setY(0);
    return null;
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const rows = (): Row[] => layer.board?.rows ?? [];

  const tick = (elapsed: number) => layer.scenery?.tick(elapsed);

  return { site, hover, layer, palette, where, cellAt, world, rows, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
