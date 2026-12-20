import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { fishCage, stiltHouse } from "./scenery-helpers";

type Index = 0 | 1 | 2;

/**
 * Lake Limboto around the gauges (never framed by the camera): animated lake
 * water, the plank boardwalk the posts stand on and the near walkway of the
 * plaques, floating fish cages (keramba) that bob on the water, stilt houses
 * with steep roofs on the far shore, green hills behind them, and the three
 * people of the story: Nenek Hadija beside the first post, Arfan in his
 * boat, and Om Ilyas on the near walkway.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  /** Depth of the near edge of the plaque walkway. */
  readonly zFront: number;
}

const PLANK = "#a77c52";

function boat(palette: GamePalette) {
  const { soga, gold } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(1.5, 0.22, 0.42, { color: "#6e4a2e", halftone: 0.4 }, 0.15);
  const arfan = makeFigure(soga, gold);
  arfan.scale.setScalar(0.8);
  arfan.position.set(0.2, 0.2, 0);
  return addAll(group, hull, arfan);
}

const setScalarForBuildScenery = ({ scale }: THREE.Group) => scale.setScalar(0.85);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { nila, sage, paper, inkSoft, clay } = palette;
  const { x1, x0, zFront } = bounds;
  const group = new THREE.Group();
  const width = x1 - x0;
  const centerX = (x0 + x1) / 2;
  const lake = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 40, 40).rotateX(-Math.PI / 2),
    makeWaterMaterial(nila, palette.water, 1)
  );
  lake.position.set(centerX, -0.14, -6);
  lake.receiveShadow = true;
  const walk = makeBlock(
    width - 2,
    0.12,
    1.5,
    { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#8c6642" },
    0.05
  );
  walk.position.set(centerX, -0.12, 0);
  const near = makeBlock(
    width - 1,
    0.12,
    Math.max(1, zFront - 1.3),
    { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#8c6642" },
    0.05
  );
  near.position.set(centerX, -0.14, (zFront + 1.3) / 2);
  const createCage = (x: number, index: Index) => {
    const group = fishCage(palette);
    group.position.set(x, -0.1, -2.3 - (index % 2) * 0.8);
    return group;
  };
  const cages = map([x0 + 1.6, centerX - 1.2, x1 - 2.4], createCage);
  const createHouse = (x: number, index: Index) => {
    const group = stiltHouse(palette);
    group.position.set(x, -0.1, -5 - (index % 2) * 0.9);
    group.rotation.y = (index - 1) * 0.15;
    return group;
  };
  const houses = map([x0 + 0.8, centerX + 1.8, x1 - 0.6], createHouse);
  const createHill = ([x, height, radius]: number[]) => {
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 16),
      makeRisoMaterial({ color: sage, halftone: 0.5 })
    );
    hill.position.set(x, height / 2 - 0.2, -10);
    return hill;
  };
  const hills = map(
    [
      [x0 - 1, 3.4, 3],
      [centerX + 2, 4.2, 3.6],
      [x1 + 2, 3, 2.6],
    ],
    createHill
  );
  const createTree = (x: number, index: Index) => {
    const tree = makeTree(sage, "#5e3720", 1.2 + (index % 2) * 0.3);
    tree.position.set(x, -0.1, -6.6);
    return tree;
  };
  const trees = map([x0 + 0.3, x1 - 1.2, centerX - 3], createTree);
  const skiff = boat(palette);
  skiff.position.set(x1 - 1.2, -0.08, -1.4);
  skiff.rotation.y = 0.5;
  const hadija = makeFigure(nila, paper);
  hadija.position.set(x0 + 2.1, 0, 0.3);
  const ilyas = makeFigure(inkSoft, clay);
  ilyas.position.set(x1 - 1.4, -0.05, (zFront + 1.3) / 2);
  [hadija, ilyas].forEach(setScalarForBuildScenery);
  addAll(group, lake, walk, near, ...cages, ...houses, ...hills, ...trees, skiff, hadija, ilyas);

  const tick = (elapsed: number) => {
    const bobCage = ({ position, rotation }: THREE.Group, index: number) => {
      position.y = -0.1 + Math.sin(elapsed * 1.1 + index * 1.7) * 0.03;
      rotation.y = Math.sin(elapsed * 0.3 + index) * 0.05;
    };
    cages.forEach(bobCage);
    skiff.position.y = -0.08 + Math.sin(elapsed * 1.3) * 0.03;
    skiff.rotation.z = Math.sin(elapsed * 0.9) * 0.04;
    hadija.rotation.y = 0.5 + Math.sin(elapsed * 0.5) * 0.3;
    ilyas.rotation.y = -2.4 + Math.sin(elapsed * 0.6 + 1) * 0.3;
  };
  return { group, tick };
}
