import * as THREE from "three";
import { forEach } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Layout } from "./layout";

/**
 * Static diorama around the bay: sea, the shore behind the jetty posts, the
 * island at the far end of the bridge and the patch of land under the board.
 * The sea never reaches the front-right of a layered bay, so the hanging depth
 * layers below stay visible.
 */

const SEA_TOP = -0.05;
const LAND_TOP = 0.12;

type Box = [x0: number, x1: number, z0: number, z1: number];

function seaSlab([x0, x1, z0, z1]: Box, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.3, z1 - z0), material);
  mesh.position.set((x0 + x1) / 2, SEA_TOP - 0.15, (z0 + z1) / 2);
  mesh.receiveShadow = true;
  return mesh;
}

function land([x0, x1, z0, z1]: Box, color: string) {
  const block = makeBlock(x1 - x0, 0.55, z1 - z0, { color, halftone: 0.35 }, 0.22);
  block.position.set((x0 + x1) / 2, LAND_TOP - 0.55, (z0 + z1) / 2);
  return block;
}

function tree(palette: GamePalette, x: number, z: number, height: number) {
  const group = makeTree(palette.sage, "#7a5236", height);
  group.position.set(x, LAND_TOP, z);
  group.rotation.y = x * 1.3 + z;
  return group;
}

function rock(palette: GamePalette, x: number, z: number, scale: number) {
  const mesh = shadowed(
    new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), makeRisoMaterial({ color: palette.inkSoft, halftone: 0.5 }))
  );
  mesh.position.set(x, SEA_TOP + 0.05, z);
  mesh.scale.set(scale * 1.3, scale * 0.7, scale);
  mesh.rotation.set(x, z, 0);
  return mesh;
}

/** Builds the scenery. */
export function buildBay(layout: Layout, palette: GamePalette) {
  const { rows, columns, layers } = layout;
  const group = new THREE.Group();
  const water = makeWaterMaterial(palette.nila, palette.water, 1);
  group.add(
    seaSlab([-2.2, columns + 2.3, -2.1, rows - 0.4], water),
    seaSlab([-2.2, columns - 0.4, rows - 0.4, rows + 0.9], water)
  );
  if (layers === 1) group.add(seaSlab([columns - 0.4, columns + 2.3, rows - 0.4, rows + 0.9], water));

  const shore = land([-3.4, -2.2, -2.1, rows + 0.9], "#d9c79e");
  const isle = land([columns + 0.4, columns + 2.3, -1.7, 0.6], "#d9c79e");
  group.add(shore, isle);

  const trees = [
    tree(palette, -2.8, -1.5, 1.3),
    tree(palette, -2.9, rows * 0.55, 1.1),
    tree(palette, columns + 1.9, -1.25, 1.2),
  ];
  const addTree = (tree: THREE.Group) => group.add(tree);
  forEach(trees, addTree);
  group.add(rock(palette, columns + 1.7, 1.0, 0.8), rock(palette, -1.7, rows + 0.4, 0.7));
  return { group };
}

export { LAND_TOP, SEA_TOP };
