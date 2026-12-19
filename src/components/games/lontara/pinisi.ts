import * as THREE from "three";
import { clamp, map, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

/**
 * Small scenery pieces around the scribe's house: Daeng Mappe's pinisi
 * riding at anchor on the Walanae (curved hull, two masts, tanja sails), a
 * tamarind tree where the fruit bats of Soppeng hang by day, and a shelf of
 * rolled lontar manuscripts.
 */

const HULL = "#5a3a24";
const SAIL = "#efe3c4";
const BAT = "#2a2326";

export function makePinisi(palette: GamePalette) {
  const { clay, paper } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(2.2, 0.32, 0.62, { color: HULL, halftone: 0.4 }, 0.26);
  const deck = makeBlock(1.9, 0.05, 0.5, { color: clay, halftone: 0.3 }, 0.05);
  deck.position.y = 0.34;
  const stripe = makeBlock(2.24, 0.06, 0.66, { color: paper, halftone: 0.2 }, 0.05);
  stripe.position.y = 0.2;
  const mastGeo = new THREE.CylinderGeometry(0.03, 0.04, 1.7, 6);
  const mastMat = makeRisoMaterial({ color: HULL });
  const sailMat = makeRisoMaterial({ color: SAIL, halftone: 0.5 });
  sailMat.side = THREE.DoubleSide;
  const rigs = map([-0.45, 0.45], (x, index) => {
    const rig = new THREE.Group();
    const mast = shadowed(new THREE.Mesh(mastGeo, mastMat));
    mast.position.y = 1.2;
    const sail = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(0.75 - index * 0.12, 1.0), sailMat));
    sail.position.set(0.33, 1.25, 0);
    sail.rotation.z = -0.12;
    rig.add(mast, sail);
    rig.position.x = x;
    return rig;
  });
  group.add(hull, deck, stripe, ...rigs);
  return group;
}

export function makeBatTree(palette: GamePalette) {
  const { sage, clay } = palette;
  const group = makeTree(sage, clay, 2.1);
  const geometry = new THREE.ConeGeometry(0.06, 0.18, 5);
  const material = makeRisoMaterial({ color: BAT, halftone: 0.2 });
  const bats = map(
    [
      [0.3, 1.0, 0.1],
      [-0.28, 1.1, 0.12],
      [0.05, 1.3, 0.3],
    ],
    ([x, y, z]) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.rotation.x = Math.PI;
      return mesh;
    }
  );
  addAll(group, ...bats);
  return group;
}

export function makeScrollShelf(palette: GamePalette, width: number) {
  const group = new THREE.Group();
  const board = makeBlock(width, 0.06, 0.34, { color: "#6e4628", halftone: 0.3 }, 0.03);
  board.position.y = 0.5;
  const rollGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10);
  const rollMat = makeRisoMaterial({ color: "#d9b66a", halftone: 0.4 });
  const tieMat = makeRisoMaterial({ color: palette.soga, halftone: 0.2 });
  const tieGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.04, 10);
  const n = clamp(Math.floor(width / 0.5), 2, 10);
  const gap = (width - 0.3) / n;
  const rolls = times(n, (index) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(rollGeo, rollMat), new THREE.Mesh(tieGeo, tieMat));
    group.rotation.x = Math.PI / 2;
    group.position.set(-width / 2 + 0.15 + (index + 0.5) * gap, 0.6, 0);
    return group;
  });
  group.add(board, ...rolls);
  return shadowed(group);
}
