import * as THREE from "three";
import { clamp, map, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";

type Index = 0 | 1;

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
  const mastGeometry = new THREE.CylinderGeometry(0.03, 0.04, 1.7, 6);
  const mastMaterial = makeRisoMaterial({ color: HULL });
  const sailMaterial = makeRisoMaterial({ color: SAIL, halftone: 0.5 });
  sailMaterial.side = THREE.DoubleSide;
  const createRig = (x: number, index: Index) => {
    const rig = new THREE.Group();
    const mast = shadowed(new THREE.Mesh(mastGeometry, mastMaterial));
    mast.position.y = 1.2;
    const sail = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(0.75 - index * 0.12, 1.0), sailMaterial));
    sail.position.set(0.33, 1.25, 0);
    sail.rotation.z = -0.12;
    rig.add(mast, sail);
    rig.position.x = x;
    return rig;
  };
  const rigs = map([-0.45, 0.45], createRig);
  group.add(hull, deck, stripe, ...rigs);
  return group;
}

export function makeBatTree(palette: GamePalette) {
  const { sage, clay } = palette;
  const group = makeTree(sage, clay, 2.1);
  const geometry = new THREE.ConeGeometry(0.06, 0.18, 5);
  const material = makeRisoMaterial({ color: BAT, halftone: 0.2 });
  const createBat = ([x, y, z]: number[]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.x = Math.PI;
    return mesh;
  };
  const bats = map(
    [
      [0.3, 1.0, 0.1],
      [-0.28, 1.1, 0.12],
      [0.05, 1.3, 0.3],
    ],
    createBat
  );
  addAll(group, ...bats);
  return group;
}

export function makeScrollShelf(palette: GamePalette, width: number) {
  const group = new THREE.Group();
  const board = makeBlock(width, 0.06, 0.34, { color: "#6e4628", halftone: 0.3 }, 0.03);
  board.position.y = 0.5;
  const rollGeometry = new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10);
  const rollMaterial = makeRisoMaterial({ color: "#d9b66a", halftone: 0.4 });
  const tieMaterial = makeRisoMaterial({ color: palette.soga, halftone: 0.2 });
  const tieGeometry = new THREE.CylinderGeometry(0.075, 0.075, 0.04, 10);
  const rollCount = clamp(Math.floor(width / 0.5), 2, 10);
  const gap = (width - 0.3) / rollCount;
  const createGroup = (index: number) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(rollGeometry, rollMaterial), new THREE.Mesh(tieGeometry, tieMaterial));
    group.rotation.x = Math.PI / 2;
    group.position.set(-width / 2 + 0.15 + (index + 0.5) * gap, 0.6, 0);
    return group;
  };
  const rolls = times(rollCount, createGroup);
  group.add(board, ...rolls);
  return shadowed(group);
}
