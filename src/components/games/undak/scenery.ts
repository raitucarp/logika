import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeTree } from "../engine";
import type { GamePalette } from "../engine";
import type { Ground } from "./plan";
import { addAll } from "@/lib/three-add";

/**
 * The hillside under the composition (site frame): a grassy hill on a clay
 * plinth and a paved yard in front of the first terrace. Wide canvases also
 * get trees on the hill's far corners, outside the framed pieces (the camera
 * may crop them).
 */

const GRASS = "#b7c48c";
const PAVING = "#d8c8a4";

export function buildScenery(palette: GamePalette, ground: Ground, hasTrees: boolean) {
  const { clay, sage } = palette;
  const group = new THREE.Group();
  const [x0, x1, z0, z1] = ground.hill;
  const plinth = makeBlock(x1 - x0 + 0.2, 0.5, z1 - z0 + 0.2, { color: clay, halftone: 0.45 }, 0.15);
  plinth.position.set((x0 + x1) / 2, -0.95, (z0 + z1) / 2);
  const hill = makeBlock(x1 - x0, 0.5, z1 - z0, { color: GRASS, halftone: 0.4 }, 0.12);
  hill.position.set((x0 + x1) / 2, -0.5, (z0 + z1) / 2);
  const [y0, y1, yardBackZ, yardFrontZ] = ground.yard;
  const yard = makeBlock(y1 - y0, 0.06, yardFrontZ - yardBackZ, { color: PAVING, halftone: 0.3, hasGrid: true }, 0.05);
  yard.position.set((y0 + y1) / 2, -0.04, (yardBackZ + yardFrontZ) / 2);
  group.add(plinth, hill, yard);
  if (hasTrees) {
    const spots = [
      [x0 + 0.6, z0 + 0.7, 1.3],
      [x1 - 0.6, z0 + 0.6, 1.4],
      [x0 + 0.7, z1 - 0.8, 1.1],
      [x1 - 0.7, z1 - 0.9, 1.2],
    ];
    const createTree = ([x, z, treeHeight]: number[]) => {
      const tree = makeTree(sage, clay, treeHeight);
      tree.position.set(x, 0, z);
      return tree;
    };
    addAll(group, ...map(spots, createTree));
  }
  return { group };
}
