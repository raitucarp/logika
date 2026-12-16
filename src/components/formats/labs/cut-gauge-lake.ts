import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { POST_FOOT, mesh, type GaugeMats } from "./cut-gauge-props";

/** Floor of a stilt house above the bottom of the window: tanda 2 on the whole post, the bound no flood reaches. */
export const HOUSE_FLOOR = 2.4;

/** Lights, the lake bed, the water sheet (returned, it rises and falls) and the hills round Lake Limboto. */
export function addLake(scene: THREE.Scene, root: THREE.Group, m: GaugeMats) {
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
  sun.position.set(3, 7, 5);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7a5a, 1.25), sun);
  const bed = mesh(new THREE.PlaneGeometry(10, 7), m.bed, 0.3, POST_FOOT, -1.2);
  bed.rotation.x = -Math.PI / 2;
  const water = mesh(new THREE.PlaneGeometry(10, 7), m.water, 0.3, 0, -1.2);
  water.rotation.x = -Math.PI / 2;
  water.renderOrder = 2;
  const hills = map(
    [[-3.6, -4.4, 1.5, m.hill], [-1.2, -4.9, 1.9, m.farHill], [1.8, -4.6, 1.6, m.hill], [4.0, -4.2, 1.3, m.farHill]] as const,
    ([x, z, s, mat]) => {
      const h = mesh(new THREE.SphereGeometry(1, 20, 12), mat, x, POST_FOOT, z);
      h.scale.set(s * 1.6, s * 1.4, s);
      return h;
    }
  );
  addAll(root, bed, water, ...hills);
  return water;
}

/** A gable roof: a triangular prism `w` wide and `d` deep with its ridge `h` above the eaves. */
function gable(w: number, d: number, h: number, mat: THREE.Material) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return new THREE.Mesh(geo, mat);
}

/** A Gorontalo stilt house over the shallows: nine stilts, a plank floor, walls, a door, a ladder and a zinc gable roof. */
export function makeStiltHouse(m: GaugeMats) {
  const g = new THREE.Group();
  const len = HOUSE_FLOOR - POST_FOOT;
  const stilts = flatMap([-0.45, 0, 0.45], (x) => map([-0.3, 0, 0.3], (z) => mesh(new THREE.CylinderGeometry(0.035, 0.04, len, 8), m.darkPlank, x, POST_FOOT + len / 2, z)));
  const floor = mesh(new THREE.BoxGeometry(1.1, 0.07, 0.8), m.darkPlank, 0, HOUSE_FLOOR, 0);
  const walls = mesh(new THREE.BoxGeometry(0.95, 0.55, 0.66), m.plank, 0, HOUSE_FLOOR + 0.31, 0);
  const door = mesh(new THREE.BoxGeometry(0.2, 0.36, 0.02), m.darkPlank, 0.15, HOUSE_FLOOR + 0.22, 0.335);
  const roof = gable(1.2, 0.86, 0.45, m.zinc);
  roof.position.set(0, HOUSE_FLOOR + 0.58, 0);
  const rungs = map(range(5), (i) => mesh(new THREE.BoxGeometry(0.22, 0.025, 0.04), m.bamboo, 0.15, HOUSE_FLOOR - 0.12 - i * 0.16, 0.5));
  addAll(g, ...stilts, floor, walls, door, roof, ...rungs);
  return g;
}

/** Arfan's keramba: a 2 × 2 frame of bamboo cages on blue drums, nets hanging below, a little guard hut at one corner. */
export function makeKeramba(m: GaugeMats) {
  const g = new THREE.Group();
  const S = 0.42;
  forEach([-1, 0, 1], (i) => {
    g.add(mesh(new THREE.BoxGeometry(2 * S + 0.05, 0.04, 0.05), m.bamboo, 0, 0.03, i * S));
    g.add(mesh(new THREE.BoxGeometry(0.05, 0.04, 2 * S + 0.05), m.bamboo, i * S, 0.03, 0));
  });
  const drums = map([[-S, -S], [S, -S], [-S, S], [S, S], [0, 0]] as const, ([x, z]) => {
    const d = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12), m.drum, x, -0.01, z);
    d.rotation.z = Math.PI / 2;
    return d;
  });
  const nets = flatMap([-0.5, 0.5], (i) => map([-0.5, 0.5], (j) => mesh(new THREE.BoxGeometry(S - 0.06, 0.4, S - 0.06), m.net, i * S, -0.2, j * S)));
  const hut = mesh(new THREE.BoxGeometry(0.3, 0.24, 0.26), m.plank, S - 0.05, 0.17, -S + 0.05);
  const hutRoof = gable(0.38, 0.32, 0.16, m.roof);
  hutRoof.position.set(S - 0.05, 0.29, -S + 0.05);
  addAll(g, ...drums, ...nets, hut, hutRoof);
  return g;
}

/** A floating raft of water hyacinth (eceng gondok), the plant that covers much of Lake Limboto. */
export function makeHyacinth(m: GaugeMats, n: number, seed: number) {
  const g = new THREE.Group();
  forEach(range(n), (i) => {
    const a = seed + i * 2.4;
    const r = 0.08 + (i % 3) * 0.07;
    const leaf = mesh(new THREE.SphereGeometry(0.07, 8, 6), i % 4 === 0 ? m.flower : m.leaf, Math.cos(a) * r, 0.02, Math.sin(a) * r);
    leaf.scale.set(1, 0.45, 1);
    g.add(leaf);
  });
  return g;
}
