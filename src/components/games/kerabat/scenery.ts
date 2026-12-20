import * as THREE from "three";
import { map } from "lodash-es";
import { makeTree } from "../engine";
import type { GamePalette } from "../engine";
import { at, STREET_YAW, type Layout } from "./layout";
import { makeParts, makeSao, makeTure } from "./ngada";
import { addAll } from "@/lib/three-add";
import { EARTH, GRASS, makeMountain, slab, STONE, WALL, WALL_DEPTH } from "./scenery-parts";

function plazaScenery({ streetStart, streetEnd, depthStart, depthEnd, lane }: Layout, palette: GamePalette) {
  const group = new THREE.Group();
  const createPlazaStone = (streetOffset: number) => {
    const stone = makeTure(0.7);
    stone.position.add(at(streetOffset, depthStart + 0.5));
    return stone;
  };
  const stones = map([streetStart + 0.4, streetEnd - 0.4], createPlazaStone);
  group.add(
    slab(streetStart - 0.6, streetEnd + 0.6, depthStart - 0.6, depthEnd + 1.6, -0.6, 0.6, palette.clay),
    slab(streetStart, streetEnd, depthStart, depthEnd, 0, 0.6, STONE, true),
    slab(streetStart + 0.3, streetEnd - 0.3, lane[0], lane[1], 0.03, 0.05, EARTH),
    slab(streetStart - 0.6, streetEnd + 0.6, depthEnd, depthEnd + 1.6, -0.3, 0.3, GRASS),
    ...stones
  );
  return group;
}

export function buildScenery(layout: Layout, palette: GamePalette) {
  const { hill } = layout;
  return hill === null ? plazaScenery(layout, palette) : hillScenery(layout, hill, palette);
}

/** `row` is the depth of the house row: the wall and the upper terrace stand right behind it. */
function hillScenery(layout: Layout, row: number, palette: GamePalette) {
  const { clay, paperDeep, sage } = palette;
  const {
    streetStart,
    streetEnd,
    depthEnd: front,
    lane: [laneStart, laneEnd],
  } = layout;
  const at2 = (streetOffset: number, depth: number, y = 0) => at(streetOffset, row + depth, y);
  const group = new THREE.Group();
  const plinth = slab(streetStart - 0.6, streetEnd + 0.6, row - 4.2, front + 2.6, -0.6, 0.6, clay);
  const plaza = slab(streetStart, streetEnd, row + WALL_DEPTH, front, 0, 0.6, STONE, true);
  const lane = slab(streetStart + 0.3, streetEnd - 0.3, laneStart, laneEnd, 0.03, 0.05, EARTH);
  const step = slab(streetStart - 0.6, streetEnd + 0.6, front, front + 2.6, -0.3, 0.3, GRASS);
  const wall = slab(streetStart, streetEnd, row + WALL_DEPTH - 0.35, row + WALL_DEPTH, 0.55, 1.15, WALL);
  const upper = slab(streetStart - 0.6, streetEnd + 0.6, row - 4.2, row + WALL_DEPTH - 0.35, 0.55, 1.15, GRASS);
  group.add(
    plinth,
    plaza,
    lane,
    step,
    wall,
    upper,
    makeMountain(palette, (streetStart + streetEnd) / 2 - 2, row - 7.5)
  );

  const parts = makeParts();
  const createHouse = (streetFraction: number) => {
    const sao = makeSao(palette, paperDeep, parts);
    sao.scale.setScalar(0.6);
    sao.rotation.y = STREET_YAW;
    sao.position.copy(at2(streetStart + (streetEnd - streetStart) * streetFraction, -3.4, 0.55));
    return sao;
  };
  // Smaller, unmarked houses up the slope: backdrop only, never mistaken for the plaza's.
  const houses = map([0.12, 0.45, 0.78], createHouse);
  const createTree = ([streetFraction, depth, height]: number[]) => {
    const tree = makeTree(sage, clay, height);
    tree.position.copy(at2(streetStart + (streetEnd - streetStart) * streetFraction, depth, 0.55));
    return tree;
  };
  const trees = map(
    [
      [0.03, -2.8, 1.5],
      [0.3, -3.4, 1.3],
      [0.62, -3.3, 1.4],
      [0.95, -2.9, 1.2],
    ],
    createTree
  );
  const createHillStone = ([streetOffset, depth, height]: number[]) => {
    const stone = makeTure(height);
    stone.position.add(at2(streetOffset, depth));
    return stone;
  };
  const stones = map(
    [
      [streetStart + 0.4, -1.2, 0.7],
      [streetStart + 0.75, -1.35, 0.5],
      [streetEnd - 0.5, -1.25, 0.75],
    ],
    createHillStone
  );
  addAll(group, ...houses, ...trees, ...stones);
  return group;
}
