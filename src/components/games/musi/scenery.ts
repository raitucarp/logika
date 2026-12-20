import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeBridge, makeKedai, makeKetek, makeStiltHouse } from "./landmarks";
import { addAll } from "@/lib/three-add";

type HouseIndex = 0 | 1;

type TreeIndex = 0 | 1 | 2 | 3;

/**
 * The Musi around the pieces (never framed by the camera): wide brown-green
 * water, the Seberang Ilir bank behind with houses and trees, the plank
 * terrace of the kedai on the Seberang Ulu side in front, the red towers of
 * the Ampera bridge spanning the river at the left, two ketek boats putting
 * along the river, and the three people of the story at the kedai: Pak Kemas
 * Usman, Ayu and Mang Dullah with his pempek cart.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  /** Edge of the Ilir bank (back) and of the Ulu bank (front), and the front of the terrace. */
  readonly ilirEdge: number;
  readonly uluEdge: number;
  readonly front: number;
}

const EARTH = "#8f9a62";
const PLANK = "#b48a5e";

const setScalarForBuildScenery = ({ scale }: THREE.Group) => scale.setScalar(0.8);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { nila, clay, soga, sage, inkSoft, paper, gold, paperDeep, ink } = palette;
  const { x1, x0, uluEdge, ilirEdge, front } = bounds;
  const group = new THREE.Group();
  const width = x1 - x0;
  const centerX = (x0 + x1) / 2;
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 40, uluEdge - ilirEdge + 30),
    makeWaterMaterial("#4d6b5c", palette.water, 1)
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(centerX, -0.06, (ilirEdge + uluEdge) / 2);
  water.receiveShadow = true;
  const ilir = makeBlock(width + 8, 0.35, 6, { color: EARTH, halftone: 0.4 }, 0.2);
  ilir.position.set(centerX, -0.25, ilirEdge - 3);
  const depth = Math.max(3, front - uluEdge + 2);
  const ulu = makeBlock(
    width + 8,
    0.3,
    depth,
    { color: PLANK, halftone: 0.3, hasGrid: true, gridColor: "#8e6a45" },
    0.15
  );
  ulu.position.set(centerX, -0.25, uluEdge + depth / 2);

  const bridge = makeBridge(ilirEdge - 1.5, uluEdge + 1.5, palette);
  bridge.position.x = x0 - 0.6;
  const kedai = makeKedai(palette);
  kedai.position.set(x1 + 0.6, 0, uluEdge + 1.6);
  const createKetek = (index: number) => {
    const boat = makeKetek(index === 0 ? nila : clay, palette);
    boat.position.set(centerX, 0, (ilirEdge + uluEdge) / 2 + (index === 0 ? -0.35 : 0.45));
    return boat;
  };
  const keteks = map([0, 1], createKetek);
  const createHouse = (x: number, index: HouseIndex) => {
    const stiltHouse = makeStiltHouse(index === 0 ? soga : "#7b4a2c", palette);
    stiltHouse.position.set(x, 0, ilirEdge - 1.4 - index * 0.6);
    return stiltHouse;
  };
  const houses = map([x0 + 0.6, x1 - 0.4], createHouse);
  const createTree = (x: number, index: TreeIndex) => {
    const tree = makeTree(sage, "#5e3720", 1.2 + (index % 2) * 0.35);
    tree.position.set(x, -0.08, ilirEdge - 1.0 - (index % 2) * 0.9);
    return tree;
  };
  const trees = map([x0 + 1.8, centerX - 1.2, centerX + 1.6, x1 - 1.8], createTree);
  const kemas = makeFigure(inkSoft, paper);
  kemas.position.set(x1 - 0.2, 0.05, uluEdge + 1.0);
  const ayu = makeFigure(nila, gold);
  ayu.position.set(x1 + 0.4, 0.05, uluEdge + 2.6);
  const dullah = makeFigure(soga, clay);
  dullah.position.set(x0 + 0.3, 0.05, uluEdge + 1.2);
  const cart = makeBlock(0.6, 0.35, 0.4, { color: paperDeep, halftone: 0.3 }, 0.04);
  cart.position.set(x0 + 0.95, 0.1, uluEdge + 1.3);
  const wheel = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 16), makeRisoMaterial({ color: ink })));
  wheel.position.set(x0 + 0.95, 0.14, uluEdge + 1.52);
  [kemas, ayu, dullah].forEach(setScalarForBuildScenery);
  addAll(group, water, ilir, ulu, bridge, kedai, ...keteks, ...houses, ...trees, kemas, ayu, dullah, cart, wheel);

  const span = width + 8;
  const tick = (elapsed: number) => {
    const sailKetek = ({ position, rotation }: THREE.Group, index: number) => {
      const progress = ((elapsed * (0.35 + index * 0.12) + index * 0.5) % 1) * span;
      position.x = index === 0 ? x0 - 4 + progress : x1 + 4 - progress;
      rotation.y = index === 0 ? 0 : Math.PI;
      position.y = Math.sin(elapsed * 2 + index) * 0.03;
    };
    keteks.forEach(sailKetek);
    kemas.rotation.y = 2.4 + Math.sin(elapsed * 0.4) * 0.25;
    ayu.rotation.y = 3.4 + Math.sin(elapsed * 0.6 + 1) * 0.3;
    dullah.rotation.y = 1.2 + Math.sin(elapsed * 0.5 + 2) * 0.3;
  };
  return { group, tick };
}
