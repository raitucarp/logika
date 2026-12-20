import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeJamil, makeNur, makeSinah } from "./people";
import { berugaq, lumbung, WOOD } from "./scenery-helpers";

/**
 * The courtyard around the pieces (site frame, never framed by the camera):
 * packed earth, a long pandan mat under the rows and the panel, a berugaq
 * (open pavilion on four posts under alang-alang thatch) behind, a lumbung
 * rice barn with its tall rounded roof, coconut palms, a bamboo fence and
 * Rinjani far away; Inaq Sinah, Amaq Jamil and Baiq Nur stand by the mat.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

const EARTH = "#c7a77a";
const MATERIAL = "#dcc48c";

function palm(palette: GamePalette, height: number) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, height, 7),
    makeRisoMaterial({ color: "#8a6a45", halftone: 0.4 })
  );
  trunk.position.y = height / 2;
  trunk.rotation.z = 0.08;
  const createLeaf = (index: number) => {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.9, 4),
      makeRisoMaterial({ color: palette.sage, halftone: 0.45 })
    );
    leaf.position.set(Math.cos(index * 1.26) * 0.35 + 0.08, height - 0.05, Math.sin(index * 1.26) * 0.35);
    leaf.rotation.set(Math.sin(index * 1.26) * 1.2, 0, -Math.cos(index * 1.26) * 1.2);
    return leaf;
  };
  const crown = map([0, 1, 2, 3, 4], createLeaf);
  group.add(trunk, ...crown);
  return shadowed(group);
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = bounds;
  const centerX = (x0 + x1) / 2;
  const width = x1 - x0;
  const ground = makeBlock(width + 5, 0.14, z1 - z0 + 4, { color: EARTH, halftone: 0.35 }, 0.05);
  ground.position.set(centerX, -0.16, (z0 + z1) / 2 + 0.6);
  const material = makeBlock(
    width - 0.6,
    0.03,
    z1 - z0 - 0.4,
    { color: MATERIAL, halftone: 0.3, hasGrid: true, gridColor: "#b89a5e" },
    0.03
  );
  material.position.set(centerX, -0.03, (z0 + z1) / 2);
  const hall = berugaq();
  hall.position.set(x0 + 0.8, 0, z0 - 1.3);
  const barn = lumbung();
  barn.position.set(x1 - 0.6, 0, z0 - 1.2);
  const createPalm = ([x, z, height]: number[]) => {
    const group = palm(palette, height);
    group.position.set(x, 0, z);
    return group;
  };
  const palms = map(
    [
      [x0 - 0.9, z0 + 0.4, 2.4],
      [x1 + 0.9, z0 + 1.2, 2.1],
      [centerX + 1.2, z0 - 2.2, 2.6],
    ],
    createPalm
  );
  const tree = makeTree(palette.sage, WOOD, 1.6);
  tree.position.set(x0 - 1.2, 0, z1 - 0.4);
  const fence = makeBlock(
    width + 3,
    0.35,
    0.08,
    { color: "#c9b27a", halftone: 0.45, hasGrid: true, gridColor: "#9c8450" },
    0.02
  );
  fence.position.set(centerX, 0, z0 - 2.4);
  const rinjani = new THREE.Mesh(
    new THREE.ConeGeometry(5, 3.4, 7),
    makeRisoMaterial({ color: "#7d8f99", halftone: 0.5 })
  );
  rinjani.position.set(centerX - 2, 1.5, z0 - 10);
  const sinah = makeSinah(palette);
  sinah.position.set(x0 + 0.2, 0, z0 + 0.6);
  const jamil = makeJamil(palette);
  jamil.group.position.set(x0 + 0.2, 0, z1 - 0.9);
  const nur = makeNur(palette);
  nur.position.set(x1 - 0.2, 0, z0 + 0.9);
  group.add(ground, material, rinjani, hall, barn, tree, fence, sinah, jamil.group, nur, ...palms);
  group.traverse(setNoFrame);
  const life = { wave: 0 };
  const tick = (deltaSeconds: number, elapsed: number, isEager: boolean) => {
    life.wave += ((isEager ? 1 : 0) - life.wave) * (1 - Math.exp(-deltaSeconds * 4));
    sinah.rotation.y = 0.6 + Math.sin(elapsed * 0.5) * 0.2;
    nur.rotation.y = -0.6 + Math.sin(elapsed * 0.7 + 1) * 0.25;
    jamil.group.rotation.y = 0.8 + Math.sin(elapsed * 0.6) * 0.15;
    jamil.sticks.rotation.z = Math.sin(elapsed * 9) * 0.5 * life.wave;
    jamil.group.position.y = Math.abs(Math.sin(elapsed * 6)) * 0.05 * life.wave;
    const setRotationZ = ({ rotation }: THREE.Group, index: number) =>
      (rotation.z = Math.sin(elapsed * 0.7 + index) * 0.02);
    palms.forEach(setRotationZ);
  };
  return { group, tick, jamil: jamil.group };
}
