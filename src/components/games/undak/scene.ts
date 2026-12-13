import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette, IsoStage } from "../engine";
import { screenBox } from "./frame";
import { buildFurniture } from "./furniture";
import { extentsOf, SITE_TURN, yardSpot } from "./layout";
import type { Look } from "./look";
import { Q } from "./punden";
import type { RoundInfo } from "./round";
import { dropObject } from "./sprites";
import { makeStone, type StoneView } from "./stones";
import { buildTerraces, type TerraceView } from "./terraces";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Builds the hill of one level (turned so the punden faces the viewer) and
 * the pieces of each round: terraces and stones are rebuilt per round, the
 * lontar, basket, gong, elder and scenery stay. `look` decides the layout
 * (wide or tall composition, label size); a new look means a new scene.
 */

const INKS = (p: GamePalette) => [p.soga, p.nila, p.gold, p.sage, p.clay, p.ink];

export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, look: Look) {
  const { palette, root } = stage;
  const grid = look.plan.grid;
  const ext = extentsOf(spec, grid);
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const { scenery, lontar, basket, gong, elder } = buildFurniture(look, palette, labels);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  site.add(scenery.group, lontar.group, basket.group, gong.group, elder.group, hover);

  const layer = { group: new THREE.Group(), terraces: [] as TerraceView[], stones: new Map<string, StoneView>() };

  /** Fresh terraces and stones for a round, resting in the yard. */
  const setRound = (info: RoundInfo) => {
    dropObject(layer.group);
    const group = new THREE.Group();
    const built = buildTerraces(info.spec.terraces, info.spec.width, ext, palette, (k) => fill(labels.terraceSign, { k }), look);
    const inks = INKS(palette);
    const stones = map(info.spec.stones, (s, i) => {
      const view = makeStone(s.id, info.label(s.id), inks[i % inks.length], palette, look);
      const spot = yardSpot(grid, i, info.spec.stones.length);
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
  /** Stones jump to where they belong (after a new look rebuilt the scene). */
  const settle = () => layer.stones.forEach((s) => s.group.position.copy(s.home));

  /** Only the playable pieces and the planned composition are framed; scenery may be cropped. */
  const frameBox = () => {
    const box = look.plan.box;
    site.updateMatrixWorld(true);
    const corners = map(
      [
        [box.sx0, box.sy0],
        [box.sx1, box.sy1],
      ],
      ([x, y]) => site.localToWorld(new THREE.Vector3(x, 0, -y / Q))
    );
    return screenBox([layer.group, lontar.group, basket.group, gong.group, elder.group], corners);
  };

  const tick = (dt: number, elapsed: number) => {
    gong.tick(dt);
    layer.stones.forEach((s) => s.tick(dt, elapsed));
    elder.figure.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
  };

  const dispose = () => dropObject(site);

  return { site, ext, grid, look, lontar, basket, gong, elder, hover, layer, setRound, dropIn, settle, frameBox, tick, dispose };
}

export type Scene = ReturnType<typeof buildScene>;
