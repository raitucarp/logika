import * as THREE from "three";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { addAll } from "@/lib/three-add";
import { buildAxes } from "./axes";
import { buildBoard, type Board, type BoardText } from "./board";
import { buildGarden } from "./garden";
import { buildLines } from "./lines";
import type { Plan } from "./plan";
import { buildRails } from "./rails";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { buildTags } from "./tags";
import { buildTrolley } from "./trolley";
import type { Labels, Specification } from "./types";

/**
 * Builds the garden for one level: scenery, slopes and bushes, rails, the
 * light lines, the trolley, the floating tags and the hover ring. `place`
 * lays out the texts that follow the plan (edge numbers, signs, the order
 * board) and rebuilds them at the plan's text scale.
 */

export const SITE_TURN = Math.PI / 4;

interface LayerState {
  plan: Plan | null;
  axes: THREE.Group | null;
  board: Board | null;
  text: BoardText;
}

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  addAll(root, site);
  const garden = buildGarden(specification, palette);
  const scenery = buildScenery(specification, palette);
  const rails = buildRails(specification);
  const lines = buildLines(specification, palette);
  const trolley = buildTrolley(palette);
  const tags = buildTags(palette);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  addAll(site, scenery.group, garden.group, rails.group, lines.group, trolley.group, tags.group, hover);

  const layer: LayerState = {
    plan: null,
    axes: null,
    board: null,
    text: { title: labels.boardTitle, order: "", next: "" },
  };

  const place = (plan: Plan) => {
    if (layer.axes) dropObject(layer.axes);
    if (layer.board) dropObject(layer.board.group);
    const axes = buildAxes(specification, labels, plan, palette);
    const board = buildBoard(plan, layer.text, palette);
    addAll(site, axes, board.group);
    tags.rescale(plan.textScale);
    Object.assign(layer, { plan, axes, board });
  };

  const setBoard = (text: BoardText) => {
    layer.text = text;
    layer.board?.set(text);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());
  /** A world point in the site frame (for picking on the slope). */
  const toSite = (point: THREE.Vector3) => site.worldToLocal(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    scenery.tick(elapsed);
    rails.tick(deltaSeconds);
    trolley.tick(elapsed);
    layer.board?.tick(deltaSeconds, elapsed);
  };

  return { site, palette, garden, rails, lines, trolley, tags, hover, layer, place, setBoard, world, toSite, tick };
}

export type Scene = ReturnType<typeof buildScene>;
