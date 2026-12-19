import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeBaso, makeMappe } from "./people";
import { makeBatTree, makePinisi, makeScrollShelf } from "./pinisi";
import { addAll } from "@/lib/three-add";

/**
 * The scribe's house around the pieces (site frame, never framed by the
 * camera): the plank floor of a Bugis rumah panggung on its stilts, the back
 * wall under a three-tiered timpa laja gable, a shelf of lontar rolls, the
 * stairs where Daeng Mappe stands with a letter, Baso beside the rack, and
 * outside the Walanae river with the pinisi, banana trees and the bat tree.
 * The floor spans `b`, the footprint of the pieces.
 */

export interface Bounds {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

const PLANK = "#c49a68";
const WOOD = "#6e4628";
const WALL = "#a7744a";
const GRASS = "#b5c38a";
const LEAF = "#6f8f4e";

function gable(width: number, palette: GamePalette) {
  const group = new THREE.Group();
  const prism = new THREE.CylinderGeometry(1, 1, 0.14, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI);
  const tiers = map([0, 1, 2], (i) => {
    const m = shadowed(new THREE.Mesh(prism, makeRisoMaterial({ color: i % 2 ? palette.clay : WALL, halftone: 0.45 })));
    const sy = 0.75 - i * 0.18;
    m.scale.set((width / 1.732) * (1 - i * 0.2), sy, 1);
    m.position.set(0, 0.5 * sy, 0.08 * i);
    return m;
  });
  addAll(group, ...tiers);
  return group;
}

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = b;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const floor = makeBlock(w, 0.16, z1 - z0, { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: WOOD }, 0.06);
  floor.position.set(cx, -0.16, (z0 + z1) / 2);
  const stiltGeo = new THREE.CylinderGeometry(0.09, 0.1, 1.6, 7);
  const stiltMat = makeRisoMaterial({ color: WOOD, halftone: 0.3 });
  const stilts = map([0, 0.33, 0.67, 1], (t) => {
    const s = shadowed(new THREE.Mesh(stiltGeo, stiltMat));
    s.position.set(x0 + 0.2 + t * (w - 0.4), -0.96, z1 - 0.2);
    return s;
  });
  const ground = makeBlock(w + 8, 0.4, z1 - z0 + 7, { color: GRASS, halftone: 0.4 }, 0.15);
  ground.position.set(cx - 2.5, -2.16, (z0 + z1) / 2 - 1);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(12, 40), makeWaterMaterial(palette.nila, palette.water, 0.95));
  river.rotation.x = -Math.PI / 2;
  river.position.set(x1 + 7.2, -1.85, (z0 + z1) / 2);
  const wall = makeBlock(w, 1.35, 0.14, { color: WALL, halftone: 0.45, hasGrid: true, gridColor: WOOD }, 0.04);
  wall.position.set(cx, 0, z0 + 0.07);
  const roof = gable(Math.min(w, 9), palette);
  roof.position.set(cx, 1.35, z0 + 0.07);
  const shelf = makeScrollShelf(palette, Math.min(w * 0.4, 4));
  shelf.position.set(x0 + w * 0.3, 0, z0 + 0.32);
  const stairs = map([0, 1, 2], (i) => {
    const s = makeBlock(0.9, 0.12, 0.34, { color: WOOD, halftone: 0.35 }, 0.03);
    s.position.set(x0 - 0.5, -0.5 - i * 0.48, z1 - 0.6 + i * 0.3);
    return s;
  });
  const pinisi = makePinisi(palette);
  pinisi.position.set(x1 + 3.2, -1.95, z0 + 1.2);
  pinisi.rotation.y = 0.4;
  const bats = makeBatTree(palette);
  bats.position.set(x0 - 1.4, -1.96, z0 + 0.4);
  const bananas = map(
    [
      [x1 + 0.9, z1 + 0.6],
      [x0 - 1.6, z1 - 0.2],
    ],
    ([x, z]) => {
      const t = makeTree(LEAF, palette.clay, 1.7);
      t.position.set(x, -1.96, z);
      return t;
    }
  );
  const baso = makeBaso(palette);
  baso.position.set(x0 + 0.5, 0, z0 + 1.2);
  const mappe = makeMappe(palette);
  mappe.position.set(x0 + 0.55, 0, z1 - 0.55);
  group.add(floor, ground, river, wall, roof, shelf, pinisi, bats, baso, mappe, ...stilts, ...stairs, ...bananas);
  group.traverse((o) => (o.userData.noFrame = true));

  const tick = (elapsed: number) => {
    pinisi.position.y = -1.95 + Math.sin(elapsed * 1.2) * 0.04;
    pinisi.rotation.z = Math.sin(elapsed * 0.9) * 0.03;
    baso.rotation.y = 0.6 + Math.sin(elapsed * 0.8) * 0.3;
    mappe.rotation.y = 0.4 + Math.sin(elapsed * 0.6 + 1) * 0.2;
  };
  return { group, tick };
}
