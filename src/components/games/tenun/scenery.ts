import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { FLOOR } from "./layout";
import { label } from "./sprites";

/**
 * The workshop around the boards (site frame, never framed by the camera):
 * the plank deck of Sopo Partonun on Lake Toba, carved posts with gorga
 * caps, pines on the shore, the ferry "Sinar Toba" bobbing behind, and
 * Ompung Rumondang and Uli at work. The deck spans `b`, the workshop's
 * footprint in either arrangement.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
  /** Where Uli stands along the back edge. */
  readonly uliX: number;
}

const DECK = "#c8a476";
const WOOD = "#8a5a36";
const HULL = "#e9e2d2";

function ferry(palette: GamePalette, name: string, hasTag: boolean) {
  const { soga, nila, paper } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(2.2, 0.34, 0.8, { color: HULL, halftone: 0.35 }, 0.3);
  const stripe = makeBlock(2.24, 0.08, 0.84, { color: soga, halftone: 0.2 }, 0.04);
  stripe.position.y = 0.26;
  const cabin = makeBlock(1.1, 0.42, 0.6, { color: nila, halftone: 0.35 }, 0.08);
  cabin.position.set(-0.2, 0.36, 0);
  const tag = label(name, { color: paper, background: nila, size: 0.26 });
  tag.position.y = 1.15;
  tag.visible = hasTag;
  group.add(hull, stripe, cabin, tag);
  return group;
}

function post(palette: GamePalette) {
  const group = new THREE.Group();
  const pole = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.6, 8), makeRisoMaterial({ color: WOOD, halftone: 0.3 }))
  );
  pole.position.y = 0.8;
  const cap = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 4), makeRisoMaterial({ color: palette.soga, halftone: 0.25 }))
  );
  cap.position.y = 1.75;
  group.add(pole, cap);
  return group;
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(bounds: Bounds, palette: GamePalette, ferryName: string, hasTag: boolean) {
  const { nila, sage, clay, soga, paper, gold } = palette;
  const group = new THREE.Group();
  group.userData.noFrame = true;
  const { x0, x1, z0, z1, uliX } = bounds;
  const deck = makeBlock(x1 - x0, 0.3, z1 - z0, { color: DECK, halftone: 0.35, hasGrid: true, gridColor: WOOD }, 0.1);
  deck.position.set((x0 + x1) / 2, -0.62, (z0 + z1) / 2);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), makeWaterMaterial(nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set((x0 + x1) / 2, -0.7, z0 - 8);
  const boat = ferry(palette, ferryName, hasTag);
  boat.position.set(x0 + 2.4, -0.62, z0 - 2.2);
  const createGroup = ([x, z]: number[]) => {
    const group = post(palette);
    group.position.set(x, FLOOR, z);
    return group;
  };
  const posts = map(
    [
      [x0 + 0.3, z0 + 0.3],
      [x1 - 0.3, z0 + 0.3],
    ],
    createGroup
  );
  const createTree = ([x, z, treeHeight]: number[]) => {
    const tree = makeTree(sage, clay, treeHeight);
    tree.position.set(x, -0.7, z);
    return tree;
  };
  const trees = map(
    [
      [x1 + 0.9, z0 - 0.6, 1.6],
      [x1 + 1.6, z0 + 1.2, 1.3],
      [x0 - 0.9, z0 - 0.2, 1.45],
    ],
    createTree
  );
  const ompung = makeFigure(soga, paper);
  ompung.position.set(x0 + 0.25, FLOOR, z1 - 1.6);
  const uli = makeFigure(nila, gold);
  uli.scale.setScalar(0.82);
  uli.position.set(uliX, FLOOR, z0 + 0.65);
  group.add(deck, water, boat, ompung, uli, ...posts, ...trees);
  group.traverse(setNoFrame);

  const tick = (elapsed: number) => {
    boat.position.y = -0.62 + Math.sin(elapsed * 1.3) * 0.05;
    boat.rotation.z = Math.sin(elapsed * 1.1) * 0.03;
    boat.position.x = x0 + 2.4 + Math.sin(elapsed * 0.15) * 1.2;
    uli.rotation.y = Math.sin(elapsed * 0.9) * 0.4;
    ompung.rotation.y = 0.4 + Math.sin(elapsed * 0.6) * 0.2;
  };
  return { group, tick };
}
