import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeJamil, makeNur, makeSinah } from "./people";

/**
 * The courtyard around the pieces (site frame, never framed by the camera):
 * packed earth, a long pandan mat under the rows and the panel, a berugaq
 * (open pavilion on four posts under alang-alang thatch) behind, a lumbung
 * rice barn with its tall rounded roof, coconut palms, a bamboo fence and
 * Rinjani far away; Inaq Sinah, Amaq Jamil and Baiq Nur stand by the mat.
 */

export interface Bounds {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

const EARTH = "#c7a77a";
const MAT = "#dcc48c";
const THATCH = "#b39257";
const WOOD = "#6b4a2e";

function berugaq() {
  const g = new THREE.Group();
  const floor = makeBlock(1.8, 0.12, 1.4, { color: WOOD, halftone: 0.35 }, 0.04);
  floor.position.y = 0.45;
  const posts = map([[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]], ([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), makeRisoMaterial({ color: WOOD }));
    p.position.set(x, 0.75, z);
    return p;
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.9, 4), makeRisoMaterial({ color: THATCH, halftone: 0.55 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.85;
  g.add(floor, ...posts, roof);
  return shadowed(g);
}

function lumbung() {
  const g = new THREE.Group();
  const legs = map([[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]], ([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 6), makeRisoMaterial({ color: WOOD }));
    p.position.set(x, 0.45, z);
    return p;
  });
  const deck = makeBlock(1, 0.08, 1, { color: WOOD, halftone: 0.3 }, 0.03);
  deck.position.y = 0.9;
  const roof = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), makeRisoMaterial({ color: THATCH, halftone: 0.55 }));
  roof.scale.y = 2.1;
  roof.position.y = 0.95;
  g.add(...legs, deck, roof);
  return shadowed(g);
}

function palm(palette: GamePalette, h: number) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, h, 7), makeRisoMaterial({ color: "#8a6a45", halftone: 0.4 }));
  trunk.position.y = h / 2;
  trunk.rotation.z = 0.08;
  const crown = map([0, 1, 2, 3, 4], (i) => {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 4), makeRisoMaterial({ color: palette.sage, halftone: 0.45 }));
    leaf.position.set(Math.cos(i * 1.26) * 0.35 + 0.08, h - 0.05, Math.sin(i * 1.26) * 0.35);
    leaf.rotation.set(Math.sin(i * 1.26) * 1.2, 0, -Math.cos(i * 1.26) * 1.2);
    return leaf;
  });
  g.add(trunk, ...crown);
  return shadowed(g);
}

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = b;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const ground = makeBlock(w + 5, 0.14, z1 - z0 + 4, { color: EARTH, halftone: 0.35 }, 0.05);
  ground.position.set(cx, -0.16, (z0 + z1) / 2 + 0.6);
  const mat = makeBlock(w - 0.6, 0.03, z1 - z0 - 0.4, { color: MAT, halftone: 0.3, hasGrid: true, gridColor: "#b89a5e" }, 0.03);
  mat.position.set(cx, -0.03, (z0 + z1) / 2);
  const hall = berugaq();
  hall.position.set(x0 + 0.8, 0, z0 - 1.3);
  const barn = lumbung();
  barn.position.set(x1 - 0.6, 0, z0 - 1.2);
  const palms = map([[x0 - 0.9, z0 + 0.4, 2.4], [x1 + 0.9, z0 + 1.2, 2.1], [cx + 1.2, z0 - 2.2, 2.6]], ([x, z, h]) => {
    const p = palm(palette, h);
    p.position.set(x, 0, z);
    return p;
  });
  const tree = makeTree(palette.sage, WOOD, 1.6);
  tree.position.set(x0 - 1.2, 0, z1 - 0.4);
  const fence = makeBlock(w + 3, 0.35, 0.08, { color: "#c9b27a", halftone: 0.45, hasGrid: true, gridColor: "#9c8450" }, 0.02);
  fence.position.set(cx, 0, z0 - 2.4);
  const rinjani = new THREE.Mesh(new THREE.ConeGeometry(5, 3.4, 7), makeRisoMaterial({ color: "#7d8f99", halftone: 0.5 }));
  rinjani.position.set(cx - 2, 1.5, z0 - 10);
  const sinah = makeSinah(palette);
  sinah.position.set(x0 + 0.2, 0, z0 + 0.6);
  const jamil = makeJamil(palette);
  jamil.group.position.set(x0 + 0.2, 0, z1 - 0.9);
  const nur = makeNur(palette);
  nur.position.set(x1 - 0.2, 0, z0 + 0.9);
  group.add(ground, mat, rinjani, hall, barn, tree, fence, sinah, jamil.group, nur, ...palms);
  group.traverse((o) => (o.userData.noFrame = true));
  const life = { wave: 0 };
  const tick = (dt: number, elapsed: number, eager: boolean) => {
    life.wave += ((eager ? 1 : 0) - life.wave) * (1 - Math.exp(-dt * 4));
    sinah.rotation.y = 0.6 + Math.sin(elapsed * 0.5) * 0.2;
    nur.rotation.y = -0.6 + Math.sin(elapsed * 0.7 + 1) * 0.25;
    jamil.group.rotation.y = 0.8 + Math.sin(elapsed * 0.6) * 0.15;
    jamil.sticks.rotation.z = Math.sin(elapsed * 9) * 0.5 * life.wave;
    jamil.group.position.y = Math.abs(Math.sin(elapsed * 6)) * 0.05 * life.wave;
    palms.forEach((p, i) => (p.rotation.z = Math.sin(elapsed * 0.7 + i) * 0.02));
  };
  return { group, tick, jamil: jamil.group };
}
