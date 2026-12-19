import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeBridge, makeKedai, makeKetek, makeStiltHouse } from "./landmarks";
import { addAll } from "@/lib/three-add";

/**
 * The Musi around the pieces (never framed by the camera): wide brown-green
 * water, the Seberang Ilir bank behind with houses and trees, the plank
 * terrace of the kedai on the Seberang Ulu side in front, the red towers of
 * the Ampera bridge spanning the river at the left, two ketek boats putting
 * along the river, and the three people of the story at the kedai: Pak Kemas
 * Usman, Ayu and Mang Dullah with his pempek cart.
 */

export interface Bounds {
  x0: number;
  x1: number;
  /** Edge of the Ilir bank (back) and of the Ulu bank (front), and the front of the terrace. */
  edgeI: number;
  edgeU: number;
  front: number;
}

const EARTH = "#8f9a62";
const PLANK = "#b48a5e";

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const w = b.x1 - b.x0;
  const cx = (b.x0 + b.x1) / 2;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(w + 40, b.edgeU - b.edgeI + 30), makeWaterMaterial("#4d6b5c", palette.water, 1));
  water.rotation.x = -Math.PI / 2;
  water.position.set(cx, -0.06, (b.edgeI + b.edgeU) / 2);
  water.receiveShadow = true;
  const ilir = makeBlock(w + 8, 0.35, 6, { color: EARTH, halftone: 0.4 }, 0.2);
  ilir.position.set(cx, -0.25, b.edgeI - 3);
  const depth = Math.max(3, b.front - b.edgeU + 2);
  const ulu = makeBlock(w + 8, 0.3, depth, { color: PLANK, halftone: 0.3, hasGrid: true, gridColor: "#8e6a45" }, 0.15);
  ulu.position.set(cx, -0.25, b.edgeU + depth / 2);

  const bridge = makeBridge(b.edgeI - 1.5, b.edgeU + 1.5, palette);
  bridge.position.x = b.x0 - 0.6;
  const kedai = makeKedai(palette);
  kedai.position.set(b.x1 + 0.6, 0, b.edgeU + 1.6);
  const keteks = map([0, 1], (i) => {
    const boat = makeKetek(i === 0 ? palette.nila : palette.clay, palette);
    boat.position.set(cx, 0, (b.edgeI + b.edgeU) / 2 + (i === 0 ? -0.35 : 0.45));
    return boat;
  });
  const houses = map([b.x0 + 0.6, b.x1 - 0.4], (x, i) => {
    const h = makeStiltHouse(i === 0 ? palette.soga : "#7b4a2c", palette);
    h.position.set(x, 0, b.edgeI - 1.4 - i * 0.6);
    return h;
  });
  const trees = map([b.x0 + 1.8, cx - 1.2, cx + 1.6, b.x1 - 1.8], (x, i) => {
    const t = makeTree(palette.sage, "#5e3720", 1.2 + (i % 2) * 0.35);
    t.position.set(x, -0.08, b.edgeI - 1.0 - (i % 2) * 0.9);
    return t;
  });
  const kemas = makeFigure(palette.inkSoft, palette.paper);
  kemas.position.set(b.x1 - 0.2, 0.05, b.edgeU + 1.0);
  const ayu = makeFigure(palette.nila, palette.gold);
  ayu.position.set(b.x1 + 0.4, 0.05, b.edgeU + 2.6);
  const dullah = makeFigure(palette.soga, palette.clay);
  dullah.position.set(b.x0 + 0.3, 0.05, b.edgeU + 1.2);
  const cart = makeBlock(0.6, 0.35, 0.4, { color: palette.paperDeep, halftone: 0.3 }, 0.04);
  cart.position.set(b.x0 + 0.95, 0.1, b.edgeU + 1.3);
  const wheel = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 16), makeRisoMaterial({ color: palette.ink })));
  wheel.position.set(b.x0 + 0.95, 0.14, b.edgeU + 1.52);
  [kemas, ayu, dullah].forEach((f) => f.scale.setScalar(0.8));
  addAll(group, water, ilir, ulu, bridge, kedai, ...keteks, ...houses, ...trees, kemas, ayu, dullah, cart, wheel);

  const span = w + 8;
  const tick = (elapsed: number) => {
    keteks.forEach((k, i) => {
      const t = ((elapsed * (0.35 + i * 0.12) + i * 0.5) % 1) * span;
      k.position.x = i === 0 ? b.x0 - 4 + t : b.x1 + 4 - t;
      k.rotation.y = i === 0 ? 0 : Math.PI;
      k.position.y = Math.sin(elapsed * 2 + i) * 0.03;
    });
    kemas.rotation.y = 2.4 + Math.sin(elapsed * 0.4) * 0.25;
    ayu.rotation.y = 3.4 + Math.sin(elapsed * 0.6 + 1) * 0.3;
    dullah.rotation.y = 1.2 + Math.sin(elapsed * 0.5 + 2) * 0.3;
  };
  return { group, tick };
}
