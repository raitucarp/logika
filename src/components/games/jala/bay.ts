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

function tree(palette: GamePalette, x: number, z: number, h: number) {
  const t = makeTree(palette.sage, "#7a5236", h);
  t.position.set(x, LAND_TOP, z);
  t.rotation.y = x * 1.3 + z;
  return t;
}

function rock(palette: GamePalette, x: number, z: number, s: number) {
  const r = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), makeRisoMaterial({ color: palette.inkSoft, halftone: 0.5 })));
  r.position.set(x, SEA_TOP + 0.05, z);
  r.scale.set(s * 1.3, s * 0.7, s);
  r.rotation.set(x, z, 0);
  return r;
}

/** Builds the scenery; `boardAt` is the ground point under the clue board. Returns tree tops for framing. */
export function buildBay(layout: Layout, palette: GamePalette, boardAt: THREE.Vector3) {
  const { rows, cols, layers } = layout;
  const group = new THREE.Group();
  const water = makeWaterMaterial(palette.nila, palette.water, 1);
  group.add(seaSlab([-2.2, cols + 2.3, -2.1, rows - 0.4], water), seaSlab([-2.2, cols - 0.4, rows - 0.4, rows + 0.9], water));
  if (layers === 1) group.add(seaSlab([cols - 0.4, cols + 2.3, rows - 0.4, rows + 0.9], water));

  const shore = land([-3.4, -2.2, -2.1, rows + 0.9], "#d9c79e");
  const isle = land([cols + 0.4, cols + 2.3, -1.7, 0.6], "#d9c79e");
  const field = land([boardAt.x - 1.7, boardAt.x + 1.5, boardAt.z - 1.3, boardAt.z + 1.3], "#cbb98f");
  group.add(shore, isle, field);

  const trees = [
    tree(palette, -2.8, -1.5, 1.3),
    tree(palette, -2.9, rows * 0.55, 1.1),
    tree(palette, cols + 1.9, -1.25, 1.2),
    tree(palette, boardAt.x - 1.4, boardAt.z + 0.9, 1.2),
    tree(palette, boardAt.x + 0.6, boardAt.z + 1.1, 0.8),
  ];
  forEach(trees, (t) => group.add(t));
  group.add(rock(palette, cols + 1.7, 1.0, 0.8), rock(palette, -1.7, rows + 0.4, 0.7));
  /** The board's own land patch and its trees: hidden on portrait phones, where the board moves away. */
  const yard = [field, trees[3], trees[4]];
  return { group, yard, treeTops: trees.map((t) => t.position.clone().setY(LAND_TOP + 1.4)) };
}

export { LAND_TOP, SEA_TOP };
