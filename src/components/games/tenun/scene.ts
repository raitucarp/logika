import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeCard, type CardText } from "./card";
import { screenBox } from "./frame";
import { extentsOf, FLOOR, SITE_TURN, TOOL_DX } from "./layout";
import type { OrderInfo } from "./order";
import { makePegboard } from "./pegboard";
import type { SceneLayer } from "./scene-layer";
import { orderPieces, spotsFor, type Wide } from "./place";
import type { PortraitPlan } from "./plan";
import { buildScenery } from "./scenery";
import { dropObject, label, retext, scaleText } from "./sprites";
import { makeButton, makeRack, type Piece } from "./stations";
import type { Labels, Spec } from "./types";

/**
 * Builds the workshop of one level (turned so the bench faces the viewer):
 * scenery, the workbench peg board, the order card, the spool rack, the tool
 * stations and the two counter buttons. Boards, spools and stations are
 * rebuilt per order; `setMode` switches between the wide arrangement and
 * the portrait plan (larger text, card above the bench, stations below).
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { antarSign, uraiSign, ferrySign, rackSign } = labels;
  const { palette, root } = stage;
  const ext = extentsOf(spec);
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const card = makeCard(palette, ext.w, ext.d);
  const antar = makeButton(antarSign, palette.sage, palette, { action: "antar" });
  const urai = makeButton(uraiSign, palette.clay, palette, { action: "urai" });
  const signOpts = { color: palette.paper, background: palette.ink, border: palette.gold, size: 0.32 };
  const aOpts = { color: palette.paper, background: palette.nila, border: palette.ink, size: 0.28 };
  const benchSign = label(" ", signOpts);
  const aSign = label(" ", aOpts);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(card.group, antar.group, urai.group, benchSign, aSign, hover);

  const layer: SceneLayer = {
    plan: null,
    wide: { k: 1, toolDx: TOOL_DX, toolX0: 0 },
    spots: spotsFor(ext, null, { k: 1, toolDx: TOOL_DX, toolX0: 0 }),
    scenery: null,
    rack: new THREE.Group(),
    boardKey: "",
    bench: null,
    group: new THREE.Group(),
    stations: [],
    spools: new Map<string, Piece>(),
  };
  site.add(layer.group);
  const k = () => layer.plan?.k ?? layer.wide.k;

  /** Fresh stations and spools for an order; the bench is rebuilt only when the board (or the arrangement) changes. */
  const setOrder = (info: OrderInfo, text: CardText) => {
    if (info.boardKey !== layer.boardKey || !layer.bench) {
      if (layer.bench) dropObject(layer.bench.group);
      layer.bench = makePegboard(info.board, palette, { scale: layer.plan?.sb ?? 1, isInteractive: true, labelSize: 0.34 });
      scaleText(layer.bench.group, k());
      site.add(layer.bench.group);
      layer.boardKey = info.boardKey;
    }
    dropObject(layer.group);
    const { group, stations, spools } = orderPieces(info, layer.spots, labels, palette);
    scaleText(group, k());
    site.add(group);
    card.setOrder(info, text, layer.plan, k());
    Object.assign(layer, { group, stations, spools });
  };

  const shown = { bench: "", a: "" };
  /** The bench and A signs: stacked over the bench on wide screens, side by side on phones. */
  const setSigns = (bench: string, a: string | null) => {
    if (bench !== shown.bench) retext(benchSign, bench, signOpts);
    aSign.visible = a !== null;
    if (a !== null && a !== shown.a) retext(aSign, a, aOpts);
    Object.assign(shown, { bench, a: a ?? shown.a });
    const isPair = !!layer.plan && a !== null;
    const total = benchSign.scale.x + 0.2 + aSign.scale.x;
    benchSign.position.x = isPair ? -total / 2 + benchSign.scale.x / 2 : 0;
    aSign.position.x = isPair ? total / 2 - aSign.scale.x / 2 : 0;
  };

  /** Switches the arrangement (`null`: wide screens, laid out by `wide`); the next `setOrder` rebuilds the per-order pieces. */
  const setMode = (plan: PortraitPlan | null, wide: Wide) => {
    const at = spotsFor(ext, plan, wide);
    Object.assign(layer, { plan, wide, spots: at, boardKey: "" });
    if (layer.scenery) dropObject(layer.scenery.group);
    layer.scenery = buildScenery(at.scenery, palette, ferrySign, !plan);
    dropObject(layer.rack);
    layer.rack = makeRack(at.rackSize.w, at.rackSize.d, at.rackSign, rackSign, palette);
    layer.rack.position.set(at.rack.x, FLOOR, at.rack.z);
    site.add(layer.scenery.group, layer.rack);
    card.group.position.set(at.card.x, FLOOR, at.card.z);
    antar.group.position.set(at.antar.x, FLOOR, at.antar.z);
    urai.group.position.set(at.urai.x, FLOOR, at.urai.z);
    antar.sign.position.y = urai.sign.position.y = at.buttonSignY;
    benchSign.position.set(0, at.signY[0], at.signZ);
    aSign.position.set(0, at.signY[1], at.signZ);
    scaleText(site, k());
    shown.bench = "";
  };

  /** Room the widest board, the tallest card and the longest tool row need (wide screens); the sign row on phones. */
  const reach = () => {
    site.updateMatrixWorld(true);
    const { signZ } = layer.spots;
    const last = layer.spots.tool(ext.tools - 1);
    const local = layer.plan
      ? [new THREE.Vector3(0, 1, signZ - (0.2 * k()) / 0.577), new THREE.Vector3(0, 1, signZ + (0.2 * k()) / 0.577)]
      : [
          new THREE.Vector3(-ext.w / 2, 0, -ext.d / 2),
          new THREE.Vector3(ext.w / 2, 0, ext.d / 2),
          new THREE.Vector3(0, layer.spots.signY[0] + 0.25, signZ),
          new THREE.Vector3(ext.cardX, FLOOR + 2.95, ext.cardZ - ext.d * 0.31 - 0.1),
          new THREE.Vector3(last.x + 0.7, FLOOR + 1.35, last.z + 0.5),
        ];
    return map(local, (point) => site.localToWorld(point));
  };
  const frameBox = () => screenBox(root, reach());

  const pieces = () => [...layer.stations, ...layer.spools.values(), antar, urai];
  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    card.tick(elapsed);
    layer.bench?.tick(elapsed);
    pieces().forEach(({ tick }) => tick(deltaSeconds, elapsed));
  };

  return { site, ext, card, antar, urai, hover, layer, setMode, setOrder, setSigns, frameBox, tick, bench: () => layer.bench };
}

export type Scene = ReturnType<typeof buildScene>;
