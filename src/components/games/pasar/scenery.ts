import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Specification } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The floating-market diorama: a canal basin of animated water ringed by
 * grassy banks (back and left) and stone quays (front, and right where the
 * inspector works), a plank pier at the front-left for the contract board,
 * stilt houses, trees and lotus pads. Kept low and tight so the camera can
 * frame it large enough to read every sign. The houses and trees are
 * returned apart as `decor` so a portrait layout can clear them away.
 */

const STONE = "#dccaa6";
const GRASS = "#b7c48c";
const HOUSE = "#c79a64";
/** Quay widths; the right one is a wide wharf so the inspector and the reject post stand clear of the stalls. */
export const QUAY = { back: 0.7, left: 0.7, front: 0.6, right: 2.5 };
const PLANK = "#b88a57";

/** The pier at the front-left where the contract board stands: x range and far end. */
export const PIER = { x0: -1.3, x1: 0.7, z1: 8.9 };

/** A land slab whose top sits at y = 0.04, spanning x0..x1 and z0..z1. */
const slab = (x0: number, x1: number, z0: number, z1: number, color: string) => {
  const block = makeBlock(x1 - x0, 0.45, z1 - z0, { color, halftone: 0.4, hasGrid: color === STONE }, 0.05);
  block.position.set((x0 + x1) / 2, -0.41, (z0 + z1) / 2);
  return block;
};

function makeHouse(palette: GamePalette) {
  const { inkSoft, soga } = palette;
  const group = new THREE.Group();
  const createLeg = ([x, z]: number[]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 6), makeRisoMaterial({ color: inkSoft }));
    leg.position.set(x, 0.18, z);
    return leg;
  };
  const legs = map(
    [
      [-0.3, -0.3],
      [0.3, -0.3],
      [-0.3, 0.3],
      [0.3, 0.3],
    ],
    createLeg
  );
  const body = makeBlock(0.8, 0.42, 0.8, { color: HOUSE, halftone: 0.4 }, 0.04);
  body.position.y = 0.36;
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 4), makeRisoMaterial({ color: soga, halftone: 0.35 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.03;
  group.add(body, roof, ...legs);
  return group;
}

export function buildScenery(specification: Specification, palette: GamePalette) {
  const { clay, nila, sage } = palette;
  const [columns, rows] = specification.size;
  const group = new THREE.Group();
  const [x0, x1] = [-0.5 - QUAY.left, columns - 0.5 + QUAY.right];
  const [z0, z1] = [-0.5 - QUAY.back, rows - 0.5 + QUAY.front];
  const plinth = makeBlock(x1 - x0 + 0.16, 0.14, z1 - z0 + 0.16, { color: clay, halftone: 0.45 }, 0.08);
  plinth.position.set((x0 + x1) / 2, -0.5, (z0 + z1) / 2);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(columns, rows), makeWaterMaterial(nila, palette.water, 0.94));
  water.rotation.x = -Math.PI / 2;
  water.position.set((columns - 1) / 2, -0.08, (rows - 1) / 2);
  water.receiveShadow = true;
  group.add(
    plinth,
    water,
    slab(x0, columns - 0.5, z0, -0.5, GRASS),
    slab(x0, -0.5, -0.5, rows - 0.5, GRASS),
    slab(x0, columns - 0.5, rows - 0.5, z1, STONE),
    slab(columns - 0.5, x1, z0, z1, STONE),
    slab(PIER.x0, PIER.x1, z1, PIER.z1, PLANK)
  );
  const createHouse = (x: number) => {
    const house = makeHouse(palette);
    house.position.set(x, 0.04, -0.85);
    return house;
  };

  const houses = map([0.6, columns - 2.2], createHouse);
  const createTree = ([x, z, height]: number[]) => {
    const tree = makeTree(sage, clay, height);
    tree.position.set(x, 0.04, z);
    return tree;
  };
  const trees = map(
    [
      [columns * 0.45, -0.85, 1.0],
      [-0.85, rows * 0.55, 1.05],
    ],
    createTree
  );
  const padMaterial = makeRisoMaterial({ color: sage, halftone: 0.3 });
  const createPad = ([x, z]: number[]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14, 1, false, 0, Math.PI * 1.8), padMaterial);
    pad.position.set(x, -0.06, z);
    return pad;
  };
  const pads = map(
    [
      [-0.15, rows - 0.9],
      [columns - 0.9, 0.05],
      [columns * 0.5, rows - 0.8],
    ],
    createPad
  );
  addAll(group, ...houses, ...trees, ...pads);
  return { group, decor: [...houses, ...trees] };
}
