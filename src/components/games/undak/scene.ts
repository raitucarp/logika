import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette, IsoStage } from "../engine";
import { makeElder, makeGong } from "./fixtures";
import { screenBox } from "./frame";
import { extentsOf, SITE_TURN, terraceZ, yardSpot, YARD_Z } from "./layout";
import { makeBasket, makeLontar } from "./lontar";
import type { RoundInfo } from "./round";
import { buildScenery } from "./scenery";
import { dropObject } from "./sprites";
import { makeStone, type StoneView } from "./stones";
import { buildTerraces, standY, type TerraceView } from "./terraces";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the hill of one level (turned so the punden faces the viewer) and
 * the pieces of each round: terraces and stones are rebuilt per round, the
 * lontar, basket, gong, elder and scenery stay.
 */

const INKS = (p: GamePalette) => [p.soga, p.nila, p.gold, p.sage, p.clay, p.ink];

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, ui = 1) {
  const { palette, root } = stage;
  const ext = extentsOf(spec);
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(ext, palette, labels.yardSign);
  const lontar = makeLontar(ext, palette, labels.lontarSign, ui);
  const basket = makeBasket(ext, palette, labels.basketSign, ui);
  const gong = makeGong(labels.gongSign, palette, ui);
  gong.group.position.set(ext.gongX, 0, -0.9);
  const elder = makeElder(palette, ui);
  elder.group.position.set(-ext.length / 2 - 0.85, 0.02, YARD_Z + 0.75);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  site.add(scenery.group, lontar.group, basket.group, gong.group, elder.group, hover);

  const layer = { group: new THREE.Group(), terraces: [] as TerraceView[], stones: new Map<string, StoneView>() };

  /** Fresh terraces and stones for a round, resting in the yard. */
  const setRound = (info: RoundInfo) => {
    dropObject(layer.group);
    const group = new THREE.Group();
    const built = buildTerraces(info.spec.terraces, info.spec.width, ext, palette, (k) => fill(labels.terraceSign, { k }), ui);
    const inks = INKS(palette);
    const stones = map(info.spec.stones, (s, i) => {
      const view = makeStone(s.id, info.label(s.id), inks[i % inks.length], palette, ui);
      const spot = yardSpot(i, info.spec.stones.length);
      view.home.set(spot.x, 0.06, spot.z);
      view.group.position.copy(view.home);
      group.add(view.group);
      return [s.id, view] as const;
    });
    group.add(built.group);
    site.add(group);
    Object.assign(layer, { group, terraces: built.terraces, stones: new Map(stones) });
    basket.group.visible = info.spec.ledger === "close";
  };

  /** Stones fall into the yard one after another (called after framing, which wants them at rest). */
  const dropIn = () => [...layer.stones.values()].forEach((s, i) => (s.group.position.y = 2.2 + i * 0.25));

  /** Room the tallest round, a held stone with its tag, and the fullest basket need. */
  const reach = () => {
    site.updateMatrixWorld(true);
    const top = standY(ext.terraces) + 1.6;
    const back = terraceZ(ext.terraces);
    const bx = (Math.max(1, Math.ceil(ext.basket / 4)) * 1.45) / 2 + 0.5;
    const local = [
      new THREE.Vector3(-ext.length / 2 - 1.2, top, back),
      new THREE.Vector3(ext.length / 2 + 0.2, top, back),
      ...(ext.basket > 0 ? [new THREE.Vector3(ext.gongX - 0.1 - bx, 2.2, YARD_Z + 0.7), new THREE.Vector3(ext.gongX - 0.1 + bx, 2.2, YARD_Z + 0.7)] : []),
    ];
    return map(local, (v) => site.localToWorld(v));
  };
  const frameBox = () => screenBox(root, reach());

  const tick = (dt: number, elapsed: number) => {
    scenery.tick(elapsed);
    gong.tick(dt);
    layer.stones.forEach((s) => s.tick(dt, elapsed));
    elder.figure.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
  };

  return { site, ext, lontar, basket, gong, elder, hover, layer, setRound, dropIn, frameBox, tick };
}

export type Scene = ReturnType<typeof buildScene>;
