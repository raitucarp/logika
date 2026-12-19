import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeInen } from "./people";

/**
 * The village around the saf (site frame, never framed by the camera): a
 * plank stage on the meadow of a Gayo village, Lake Lut Tawar behind it,
 * pines of the highlands, a long house on stilts, coffee shrubs with red
 * cherries, and Inen Fatimah beside the mats with one rolled in her arms.
 * The stage spans `b`, the footprint of the pieces.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

const GRASS = "#b5c38a";
const PLANK = "#c8a476";
const WOOD = "#6e4628";
const ROOF = "#4b3426";
const PINE = "#5f7f5a";

function longHouse(palette: GamePalette) {
  const { clay, soga } = palette;
  const group = new THREE.Group();
  const stiltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6);
  const stiltMat = makeRisoMaterial({ color: WOOD });
  const stilts = map([-0.9, -0.3, 0.3, 0.9], (x) => {
    const mesh = shadowed(new THREE.Mesh(stiltGeo, stiltMat));
    mesh.position.set(x, 0.27, 0);
    return mesh;
  });
  const body = makeBlock(2.1, 0.5, 0.8, { color: clay, halftone: 0.4 }, 0.04);
  body.position.y = 0.55;
  const carving = makeBlock(2.14, 0.08, 0.84, { color: soga, halftone: 0.2 }, 0.02);
  carving.position.y = 0.9;
  const prism = new THREE.CylinderGeometry(0.6, 0.6, 2.3, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 2 + Math.PI);
  const roof = shadowed(new THREE.Mesh(prism, makeRisoMaterial({ color: ROOF, halftone: 0.6 })));
  roof.position.y = 1.25;
  group.add(body, carving, roof, ...stilts);
  return group;
}

function coffeeShrub(palette: GamePalette) {
  const { sage, soga } = palette;
  const group = new THREE.Group();
  const bush = shadowed(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), makeRisoMaterial({ color: sage, halftone: 0.5 })));
  bush.position.y = 0.28;
  const cherryGeo = new THREE.SphereGeometry(0.05, 8, 6);
  const cherryMat = makeRisoMaterial({ color: soga, halftone: 0.2 });
  const cherries = map([0, 2.1, 4.2], (a) => {
    const mesh = new THREE.Mesh(cherryGeo, cherryMat);
    mesh.position.set(Math.cos(a) * 0.27, 0.32, Math.sin(a) * 0.27);
    return mesh;
  });
  group.add(bush, ...cherries);
  return group;
}

export function buildScenery(bounds: Bounds, palette: GamePalette, matColor: string) {
  const { nila, water, clay } = palette;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = bounds;
  const cx = (x0 + x1) / 2;
  const lakeZ = z0 - 1.6;
  const meadow = makeBlock(x1 - x0 + 4, 0.5, z1 - lakeZ + 1, { color: GRASS, halftone: 0.4 }, 0.15);
  meadow.position.set(cx, -0.66, (lakeZ + z1 + 1) / 2);
  const stage = makeBlock(x1 - x0, 0.16, z1 - z0, { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: WOOD }, 0.08);
  stage.position.set(cx, -0.16, (z0 + z1) / 2);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 30, 16), makeWaterMaterial(nila, water, 0.95));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(cx, -0.3, lakeZ - 8);
  const house = longHouse(palette);
  house.position.set(x0 + 1.4, -0.16, z0 - 1.0);
  const pines = map(
    [
      [x1 + 0.2, z0 - 0.9, 1.9],
      [x1 + 1.1, z0 + 0.6, 1.6],
      [x0 - 0.8, z0 + 0.4, 1.7],
      [cx + 0.6, z0 - 1.2, 1.5],
    ],
    ([x, z, h]) => {
      const tree = makeTree(PINE, clay, h);
      tree.position.set(x, -0.16, z);
      return tree;
    }
  );
  const shrubs = map(
    [
      [x0 - 0.6, z1 - 0.6],
      [x1 + 0.6, z1 - 1.4],
      [x0 - 0.9, (z0 + z1) / 2],
    ],
    ([x, z]) => {
      const group = coffeeShrub(palette);
      group.position.set(x, -0.16, z);
      return group;
    }
  );
  const inen = makeInen(palette, matColor);
  inen.position.set(x0 + 0.5, 0, z1 - 0.9);
  group.add(meadow, stage, lake, house, inen, ...pines, ...shrubs);
  group.traverse(({ userData }) => (userData.noFrame = true));

  const tick = (elapsed: number) => {
    inen.rotation.y = 0.5 + Math.sin(elapsed * 0.7) * 0.25;
  };
  return { group, tick };
}
