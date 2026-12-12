import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { makeCard, type CardText } from "./card";
import { screenBox } from "./frame";
import { extentsOf, FLOOR, spoolSpot, SITE_TURN, toolSpot } from "./layout";
import { toolGlyph, type OrderInfo } from "./order";
import { makePegboard, type Pegboard } from "./pegboard";
import { buildScenery } from "./scenery";
import { dropObject, label, retext } from "./sprites";
import { makeButton, makeRack, makeSpool, makeStation, type Piece } from "./stations";
import { fill, toolName } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the workshop of one level (turned so the bench faces the viewer):
 * scenery, the workbench peg board, the order card, the spool rack, the tool
 * stations and the two counter buttons. Boards, spools and stations are
 * rebuilt per order; everything else stays.
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, ui = 1) {
  const { palette, root } = stage;
  const ext = extentsOf(spec);
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(ext, palette, labels.ferrySign, ui);
  const card = makeCard(palette, ui, ext.w, ext.d);
  card.group.position.set(ext.cardX, FLOOR, ext.cardZ);
  const rack = makeRack(3.0, labels.rackSign, palette, ui);
  rack.position.set(ext.rackX, FLOOR, 0);
  const antar = makeButton(labels.antarSign, palette.sage, palette, ui, { action: "antar" });
  antar.group.position.set(ext.cardX, FLOOR, ext.toolZ);
  const urai = makeButton(labels.uraiSign, palette.clay, palette, ui, { action: "urai" });
  urai.group.position.set(ext.rackX, FLOOR, ext.toolZ);
  const signOpts = { color: palette.paper, background: palette.ink, border: palette.gold, size: 0.32 * ui };
  const aOpts = { color: palette.paper, background: palette.nila, border: palette.ink, size: 0.28 * ui };
  const benchSign = label(" ", signOpts);
  const aSign = label(" ", aOpts);
  const back = -ext.d / 2 - 0.15;
  benchSign.position.set(0, 2.0, back);
  aSign.position.set(0, 1.6, back);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  site.add(scenery.group, card.group, rack, antar.group, urai.group, benchSign, aSign, hover);

  const layer = {
    boardKey: "",
    bench: null as Pegboard | null,
    group: new THREE.Group(),
    stations: [] as Piece[],
    spools: new Map<string, Piece>(),
  };
  site.add(layer.group);

  /** Fresh stations and spools for an order; the bench is rebuilt only when the board changes. */
  const setOrder = (info: OrderInfo, text: CardText) => {
    if (info.boardKey !== layer.boardKey || !layer.bench) {
      if (layer.bench) dropObject(layer.bench.group);
      layer.bench = makePegboard(info.board, palette, { scale: 1, ui, interactive: true, labelSize: 0.34 });
      site.add(layer.bench.group);
      layer.boardKey = info.boardKey;
    }
    dropObject(layer.group);
    const group = new THREE.Group();
    const inks = [palette.gold, palette.nila, palette.sage, palette.clay, palette.soga];
    const stations = map(info.tools, (t, i) => {
      const text = fill(labels.toolSign, { key: i + 1, glyph: toolGlyph(t), name: toolName(labels, t.kind) });
      const piece = makeStation(text, inks[i % inks.length], palette, ui, { tool: i });
      const at = toolSpot(ext, i);
      piece.group.position.set(at.x, FLOOR, at.z);
      group.add(piece.group);
      return piece;
    });
    const spools = map(info.rack, (id, i) => {
      const s = info.spools[id];
      const piece = makeSpool(id, s ? palette[s.ink] : palette.ink, palette, ui);
      const at = spoolSpot(ext, i, info.rack.length);
      piece.group.position.set(at.x, FLOOR + 0.14, at.z);
      group.add(piece.group);
      return [id, piece] as const;
    });
    site.add(group);
    card.setOrder(info, text);
    Object.assign(layer, { group, stations, spools: new Map(spools) });
  };

  const shown = { bench: "", a: "" };
  const setSigns = (bench: string, a: string | null) => {
    if (bench !== shown.bench) retext(benchSign, bench, signOpts);
    aSign.visible = a !== null;
    if (a !== null && a !== shown.a) retext(aSign, a, aOpts);
    Object.assign(shown, { bench, a: a ?? shown.a });
  };

  /** Room the widest board, the tallest card and the longest tool row need. */
  const reach = () => {
    site.updateMatrixWorld(true);
    const last = toolSpot(ext, ext.tools - 1);
    const local = [
      new THREE.Vector3(-ext.w / 2, 0, -ext.d / 2),
      new THREE.Vector3(ext.w / 2, 0, ext.d / 2),
      new THREE.Vector3(0, 2.25, back),
      new THREE.Vector3(ext.cardX, FLOOR + 2.95, ext.cardZ - ext.d * 0.31 - 0.1),
      new THREE.Vector3(last.x + 0.7, FLOOR + 1.35, last.z + 0.5),
    ];
    return map(local, (v) => site.localToWorld(v));
  };
  const frameBox = () => screenBox(root, reach());

  const pieces = () => [...layer.stations, ...layer.spools.values(), antar, urai];
  const tick = (dt: number, elapsed: number) => {
    scenery.tick(elapsed);
    card.tick(elapsed);
    layer.bench?.tick(elapsed);
    pieces().forEach((p) => p.tick(dt, elapsed));
  };

  return { site, ext, card, antar, urai, hover, layer, setOrder, setSigns, frameBox, tick, bench: () => layer.bench };
}

export type Scene = ReturnType<typeof buildScene>;
