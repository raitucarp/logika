import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, STREET_YAW, type Layout } from "./layout";
import { makeParts, makeSao, makeTure } from "./ngada";
import { addAll } from "@/lib/three-add";

/**
 * The hillside around the plaza on the slope of Gunung Inerie: a paved stone
 * terrace for the houses, an earthen lane at the front where newcomers
 * queue, a stone retaining wall up to an upper terrace with more houses and
 * trees, standing stones at the edges, a lower grassy step in front and the
 * mountain's flank rising behind (depths given from the house row). None of
 * it sets the camera framing. On portrait canvases only the plaza, the
 * queue's lane and the front step remain.
 */

const STONE = "#cdbf9f";
const WALL = "#9d927d";
const EARTH = "#d2b385";
const GRASS = "#aab979";
const WALL_D = -1.75;

/** A street-aligned slab between s0..s1 and d0..d1 whose top sits at `top`. */
function slab(s0: number, s1: number, d0: number, d1: number, top: number, height: number, color: string, hasGrid = false) {
  const block = makeBlock(s1 - s0, height, d1 - d0, { color, halftone: 0.4, hasGrid }, 0.06);
  block.rotation.y = STREET_YAW;
  block.position.copy(at((s0 + s1) / 2, (d0 + d1) / 2, top - height));
  return block;
}

function makeMountain(palette: GamePalette, s: number, d: number) {
  const cone = shadowed(new THREE.Mesh(new THREE.ConeGeometry(5.5, 4.2, 7), makeRisoMaterial({ color: "#7d8f7a", halftone: 0.55, ink: palette.nila })), false, true);
  cone.position.copy(at(s, d, 2.1 + 0.5));
  return cone;
}

function plazaScenery({ s0, s1, d0, d1, lane }: Layout, palette: GamePalette) {
  const group = new THREE.Group();
  const stones = map([s0 + 0.4, s1 - 0.4], (s) => {
    const stone = makeTure(0.7);
    stone.position.add(at(s, d0 + 0.5));
    return stone;
  });
  group.add(
    slab(s0 - 0.6, s1 + 0.6, d0 - 0.6, d1 + 1.6, -0.6, 0.6, palette.clay),
    slab(s0, s1, d0, d1, 0, 0.6, STONE, true),
    slab(s0 + 0.3, s1 - 0.3, lane[0], lane[1], 0.03, 0.05, EARTH),
    slab(s0 - 0.6, s1 + 0.6, d1, d1 + 1.6, -0.3, 0.3, GRASS),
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
  const { s0, s1, d1: front, lane: [l0, l1] } = layout;
  const at2 = (s: number, d: number, y = 0) => at(s, row + d, y);
  const group = new THREE.Group();
  const plinth = slab(s0 - 0.6, s1 + 0.6, row - 4.2, front + 2.6, -0.6, 0.6, clay);
  const plaza = slab(s0, s1, row + WALL_D, front, 0, 0.6, STONE, true);
  const lane = slab(s0 + 0.3, s1 - 0.3, l0, l1, 0.03, 0.05, EARTH);
  const step = slab(s0 - 0.6, s1 + 0.6, front, front + 2.6, -0.3, 0.3, GRASS);
  const wall = slab(s0, s1, row + WALL_D - 0.35, row + WALL_D, 0.55, 1.15, WALL);
  const upper = slab(s0 - 0.6, s1 + 0.6, row - 4.2, row + WALL_D - 0.35, 0.55, 1.15, GRASS);
  group.add(plinth, plaza, lane, step, wall, upper, makeMountain(palette, (s0 + s1) / 2 - 2, row - 7.5));

  const parts = makeParts();
  // Smaller, unmarked houses up the slope: backdrop only, never mistaken for the plaza's.
  const houses = map([0.12, 0.45, 0.78], (t) => {
    const sao = makeSao(palette, paperDeep, parts);
    sao.scale.setScalar(0.6);
    sao.rotation.y = STREET_YAW;
    sao.position.copy(at2(s0 + (s1 - s0) * t, -3.4, 0.55));
    return sao;
  });
  const trees = map(
    [
      [0.03, -2.8, 1.5],
      [0.3, -3.4, 1.3],
      [0.62, -3.3, 1.4],
      [0.95, -2.9, 1.2],
    ],
    ([t, d, h]) => {
      const tree = makeTree(sage, clay, h);
      tree.position.copy(at2(s0 + (s1 - s0) * t, d, 0.55));
      return tree;
    }
  );
  const stones = map(
    [
      [s0 + 0.4, -1.2, 0.7],
      [s0 + 0.75, -1.35, 0.5],
      [s1 - 0.5, -1.25, 0.75],
    ],
    ([s, d, h]) => {
      const stone = makeTure(h);
      stone.position.add(at2(s, d));
      return stone;
    }
  );
  addAll(group, ...houses, ...trees, ...stones);
  return group;
}
