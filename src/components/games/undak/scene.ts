import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette, IsometricStage } from "../engine";
import { screenBox } from "./frame";
import { buildFurniture } from "./furniture";
import { extentsOf, SITE_TURN, yardSpot } from "./layout";
import type { Look } from "./look";
import { DEPTH_FACTOR } from "./punden";
import type { RoundInformation } from "./round";
import { dropObject } from "./sprites";
import { makeStone, type StoneView } from "./stones";
import { buildTerraces, type TerraceView } from "./terraces";
import { fill } from "./text-fill";
import type { Labels, Specification, StoneSpecification } from "./types";

/**
 * Builds the hill of one level (turned so the punden faces the viewer) and
 * the pieces of each round: terraces and stones are rebuilt per round, the
 * lontar, basket, gong, elder and scenery stay. `look` decides the layout
 * (wide or tall composition, label size); a new look means a new scene.
 */

const INKS = ({ soga, nila, gold, sage, clay, ink }: GamePalette) => [soga, nila, gold, sage, clay, ink];

interface LayerState {
  group: THREE.Group;
  terraces: TerraceView[];
  stones: Map<string, StoneView>;
}

export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels, look: Look) {
  const { plan } = look;
  const { palette, root } = stage;
  const { grid } = plan;
  const extension = extentsOf(specification, grid);
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const { scenery, lontar, basket, gong, elder } = buildFurniture(look, palette, labels);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  site.add(scenery.group, lontar.group, basket.group, gong.group, elder.group, hover);

  const layer: LayerState = { group: new THREE.Group(), terraces: [], stones: new Map<string, StoneView>() };

  /** Fresh terraces and stones for a round, resting in the yard. */
  const setRound = ({ specification, label }: RoundInformation) => {
    dropObject(layer.group);
    const group = new THREE.Group();
    const writeTerraceSign = (terrace: number) => fill(labels.terraceSign, { k: terrace });
    const built = buildTerraces(
      specification.terraces,
      specification.width,
      extension,
      palette,
      writeTerraceSign,
      look
    );
    const inks = INKS(palette);
    const createStone = ({ id }: StoneSpecification, index: number) => {
      const view = makeStone(id, label(id), inks[index % inks.length], palette, look);
      const spot = yardSpot(grid, index, specification.stones.length);
      view.home.set(spot.x, 0.06, spot.z);
      view.group.position.copy(view.home);
      group.add(view.group);
      return [id, view] as const;
    };
    const stones = map(specification.stones, createStone);
    group.add(built.group);
    site.add(group);
    Object.assign(layer, { group, terraces: built.terraces, stones: new Map(stones) });
    basket.group.visible = specification.ledger === "close";
  };

  /** Stones fall into the yard one after another (called after framing, which wants them at rest). */
  const dropIn = () => {
    const setPositionY = ({ group }: StoneView, index: number) => (group.position.y = 2.2 + index * 0.25);
    return [...layer.stones.values()].forEach(setPositionY);
  };
  /** Stones jump to where they belong (after a new look rebuilt the scene). */
  const settle = () => {
    const copyPosition = ({ group, home }: StoneView) => group.position.copy(home);
    return layer.stones.forEach(copyPosition);
  };

  /** Only the playable pieces and the planned composition are framed; scenery may be cropped. */
  const frameBox = () => {
    const { box } = plan;
    site.updateMatrixWorld(true);
    const createCorner = ([x, y]: number[]) => site.localToWorld(new THREE.Vector3(x, 0, -y / DEPTH_FACTOR));
    const corners = map(
      [
        [box.screenX0, box.screenY0],
        [box.screenX1, box.screenY1],
      ],
      createCorner
    );
    return screenBox([layer.group, lontar.group, basket.group, gong.group, elder.group], corners);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    gong.tick(deltaSeconds);
    const tickStone = ({ tick }: StoneView) => tick(deltaSeconds, elapsed);
    layer.stones.forEach(tickStone);
    elder.figure.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
  };

  const dispose = () => dropObject(site);

  return {
    site,
    ext: extension,
    grid,
    look,
    lontar,
    basket,
    gong,
    elder,
    hover,
    layer,
    setRound,
    dropIn,
    settle,
    frameBox,
    tick,
    dispose,
  };
}

export type Scene = ReturnType<typeof buildScene>;
