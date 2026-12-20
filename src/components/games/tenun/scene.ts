import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { makeCard, type CardText } from "./card";
import { screenBox } from "./frame-points";
import { extentsOf, FLOOR, SITE_TURN, TOOL_DELTA_X } from "./layout";
import type { OrderInformation } from "./order";
import { makePegboard } from "./pegboard";
import type { SceneLayer } from "./scene-layer";
import { orderPieces, spotsFor, type Wide } from "./place";
import type { PortraitPlan } from "./plan";
import { buildScenery } from "./scenery";
import { dropObject, scaleText } from "./sprites";
import { makeButton, makeRack, type Piece } from "./stations";
import type { Labels, Specification } from "./types";
import { createSceneSigns } from "./scene-signs";

/**
 * Builds the workshop of one level (turned so the bench faces the viewer):
 * scenery, the workbench peg board, the order card, the spool rack, the tool
 * stations and the two counter buttons. Boards, spools and stations are
 * rebuilt per order; `setMode` switches between the wide arrangement and
 * the portrait plan (larger text, card above the bench, stations below).
 */
export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { antarSign, uraiSign, ferrySign, rackSign } = labels;
  const { palette, root } = stage;
  const extension = extentsOf(specification);
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const card = makeCard(palette, extension.width, extension.depth);
  const antar = makeButton(antarSign, palette.sage, palette, { action: "antar" });
  const urai = makeButton(uraiSign, palette.clay, palette, { action: "urai" });
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;

  const layer: SceneLayer = {
    plan: null,
    wide: { textScale: 1, toolDeltaX: TOOL_DELTA_X, toolX0: 0 },
    spots: spotsFor(extension, null, { textScale: 1, toolDeltaX: TOOL_DELTA_X, toolX0: 0 }),
    scenery: null,
    rack: new THREE.Group(),
    boardKey: "",
    bench: null,
    group: new THREE.Group(),
    stations: [],
    spools: new Map<string, Piece>(),
  };
  const { benchSign, markedSign, shown, setSigns } = createSceneSigns({ palette, layer });
  site.add(card.group, antar.group, urai.group, benchSign, markedSign, hover);
  site.add(layer.group);
  const currentTextScale = () => layer.plan?.textScale ?? layer.wide.textScale;

  /** Fresh stations and spools for an order; the bench is rebuilt only when the board (or the arrangement) changes. */
  const setOrder = (information: OrderInformation, text: CardText) => {
    if (information.boardKey !== layer.boardKey || !layer.bench) {
      if (layer.bench) dropObject(layer.bench.group);
      layer.bench = makePegboard(information.board, palette, {
        scale: layer.plan?.benchScale ?? 1,
        isInteractive: true,
        labelSize: 0.34,
      });
      scaleText(layer.bench.group, currentTextScale());
      site.add(layer.bench.group);
      layer.boardKey = information.boardKey;
    }
    dropObject(layer.group);
    const { group, stations, spools } = orderPieces(information, layer.spots, labels, palette);
    scaleText(group, currentTextScale());
    site.add(group);
    card.setOrder(information, text, layer.plan, currentTextScale());
    Object.assign(layer, { group, stations, spools });
  };

  /** Switches the arrangement (`null`: wide screens, laid out by `wide`); the next `setOrder` rebuilds the per-order pieces. */
  const setMode = (plan: PortraitPlan | null, wide: Wide) => {
    const at = spotsFor(extension, plan, wide);
    Object.assign(layer, { plan, wide, spots: at, boardKey: "" });
    if (layer.scenery) dropObject(layer.scenery.group);
    layer.scenery = buildScenery(at.scenery, palette, ferrySign, !plan);
    dropObject(layer.rack);
    layer.rack = makeRack(at.rackSize.width, at.rackSize.depth, at.rackSign, rackSign, palette);
    layer.rack.position.set(at.rack.x, FLOOR, at.rack.z);
    site.add(layer.scenery.group, layer.rack);
    card.group.position.set(at.card.x, FLOOR, at.card.z);
    antar.group.position.set(at.antar.x, FLOOR, at.antar.z);
    urai.group.position.set(at.urai.x, FLOOR, at.urai.z);
    antar.sign.position.y = urai.sign.position.y = at.buttonSignY;
    benchSign.position.set(0, at.signY[0], at.signZ);
    markedSign.position.set(0, at.signY[1], at.signZ);
    scaleText(site, currentTextScale());
    shown.bench = "";
  };

  /** Room the widest board, the tallest card and the longest tool row need (wide screens); the sign row on phones. */
  const reach = () => {
    site.updateMatrixWorld(true);
    const { signZ } = layer.spots;
    const last = layer.spots.tool(extension.tools - 1);
    const local = layer.plan
      ? [
          new THREE.Vector3(0, 1, signZ - (0.2 * currentTextScale()) / 0.577),
          new THREE.Vector3(0, 1, signZ + (0.2 * currentTextScale()) / 0.577),
        ]
      : [
          new THREE.Vector3(-extension.width / 2, 0, -extension.depth / 2),
          new THREE.Vector3(extension.width / 2, 0, extension.depth / 2),
          new THREE.Vector3(0, layer.spots.signY[0] + 0.25, signZ),
          new THREE.Vector3(extension.cardX, FLOOR + 2.95, extension.cardZ - extension.depth * 0.31 - 0.1),
          new THREE.Vector3(last.x + 0.7, FLOOR + 1.35, last.z + 0.5),
        ];
    const toWorldPoint = (point: THREE.Vector3) => site.localToWorld(point);
    return map(local, toWorldPoint);
  };
  const frameBox = () => screenBox(root, reach());

  const pieces = () => [...layer.stations, ...layer.spools.values(), antar, urai];
  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    card.tick(elapsed);
    layer.bench?.tick(elapsed);
    const tickPiece = ({ tick }: Piece) => tick(deltaSeconds, elapsed);
    pieces().forEach(tickPiece);
  };

  return {
    site,
    external: extension,
    card,
    antar,
    urai,
    hover,
    layer,
    setMode,
    setOrder,
    setSigns,
    frameBox,
    tick,
    bench: () => layer.bench,
  };
}

export type Scene = ReturnType<typeof buildScene>;
