import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBeamMaterial, makeBlock, makeMarker, makePulseMaterial } from "../engine";
import type { IsometricStage } from "../engine";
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

function makeBoard(plan: Plan, labels: Labels, stage: IsometricStage, plaqueCount: number) {
  const { windowSize, cellX, nameX, rowZ, counterZ, cellWidth, rowDepth } = plan;
  const { palette } = stage;
  const group = new THREE.Group();
  const headStyle = { color: palette.nila, size: SIZE.head };
  const createHead = (index: number) => {
    const sprite = label(" ", headStyle);
    sprite.position.set(cellX(index), HEAD_Y, 0);
    return sprite;
  };
  const heads = map(range(windowSize), createHead);
  const corner = label(" ", { color: palette.paper, background: palette.nila, border: palette.ink, size: SIZE.head });
  corner.position.set(nameX, HEAD_Y, 0);
  const createRow = (index: number) => makeRow(rowZ(index), plan, palette, labels.tail, false);
  const rows = map(range(windowSize), createRow);
  const ghost = makeRow(rowZ(windowSize), plan, palette, labels.tail, false);
  const counter = makeRow(counterZ, plan, palette, labels.tail, true);
  const createPlate = (index: number) => {
    const plate = makeBlock(cellWidth * 0.94, 0.03, rowDepth * 0.66, { color: "#9fc3c8", halftone: 0.2 }, 0.03);
    plate.position.set(cellX(index), 0.0, rowZ(index));
    return plate;
  };
  const plates = map(range(windowSize), createPlate);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(cellWidth * 0.9, 1), makePulseMaterial(palette.gold));
  lane.rotation.x = -Math.PI / 2;
  lane.position.y = 0.015;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(cellWidth * 0.42, cellWidth * 0.42, 1.6, 20, 1, true),
    makeBeamMaterial(palette.gold)
  );
  const plaques = makePlaques(plaqueCount, plan, palette);
  group.add(...heads, corner, ...plates, lane, beam, ...map([...rows, ghost, counter], "group"), plaques.group);
  scaleText(group, plan.textScale);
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
      const synchronizeHead = (head: THREE.Sprite, index: number) => {
        head.visible = index < size;
        plates[index].visible = index < size;
        const style = index === hot ? { color: palette.ink, background: palette.gold, size: SIZE.head } : headStyle;
        retext(head, String(start + index), style);
      };
      heads.forEach(synchronizeHead);
    },
    /** The glowing lane from card i's diagonal bar down to the counter-card (null: none). */
    setLane: (index: number | null) => {
      lane.visible = beam.visible = index !== null;
      if (index === null) return;
      const z0 = rowZ(index);
      lane.scale.y = counterZ - z0;
      lane.position.set(cellX(index), 0.015, (counterZ + z0) / 2);
      beam.position.set(cellX(index), 0.8, z0);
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

  /** Where a target stands (site frame), for the hover ring. */
  const where = ({ plaque, beat }: Target): THREE.Vector3 | null => {
    const { plan } = layer;
    if (!plan) return null;
    if (plaque !== undefined) return new THREE.Vector3(plan.columnX, 0, plan.plaqueZ(plaque));
    if (beat !== undefined) return new THREE.Vector3(plan.cellX(beat), 0, plan.counterZ);
    return null;
  };

  /** A row's place: card rows 0 … N − 1, −1 for the counter-card. */
  const rowAt = (rowIndex: number, index = 0): THREE.Vector3 => {
    const { plan } = layer;
    if (!plan) return new THREE.Vector3();
    return new THREE.Vector3(plan.cellX(index), 0.4, rowIndex < 0 ? plan.counterZ : plan.rowZ(rowIndex));
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const rows = (): Row[] => layer.board?.rows ?? [];

  const tick = (elapsed: number) => layer.scenery?.tick(elapsed);

  return { site, hover, layer, palette, where, rowAt, world, rows, place, tick };
}

export type Scene = ReturnType<typeof buildScene>;
