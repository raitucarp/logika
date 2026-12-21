import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { SEA_Y, type Layout } from "./layout";

type Index = 0 | 1 | 2;

/**
 * The Nusa Rempah sea diorama: animated water between grassy land at the back and
 * left, a smoking volcano behind, clove trees, reef rocks, and a plank quay on
 * the right with mooring posts.
 */

const GRASS = "#b7c48c";
const PLANK = "#b98a57";
const ROCK = "#8d8578";

/** A land slab whose top sits at y = 0.04, spanning x0..x1 and z0..z1. */
const slab = (x0: number, x1: number, z0: number, z1: number, color: string, halftone = 0.4) => {
  const block = makeBlock(x1 - x0, 0.6, z1 - z0, { color, halftone }, 0.05);
  block.position.set((x0 + x1) / 2, -0.56, (z0 + z1) / 2);
  return block;
};

function makeVolcano(palette: GamePalette) {
  const { sage, inkSoft, paperDeep } = palette;
  const group = new THREE.Group();
  const cone = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.28, 1.15, 1.7, 10), makeRisoMaterial({ color: sage, halftone: 0.5 }))
  );
  cone.position.y = 0.85;
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.42, 0.42, 10),
    makeRisoMaterial({ color: inkSoft, halftone: 0.5 })
  );
  cap.position.y = 1.55;
  const smokeMaterial = makeRisoMaterial({ color: paperDeep, transparent: true, opacity: 0.85, halftone: 0.2 });
  const createPuff = (index: number) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 + index * 0.06, 10, 8), smokeMaterial);
    puff.position.set(index * 0.12, 1.9 + index * 0.28, -index * 0.08);
    return puff;
  };
  const puffs = times(3, createPuff);
  group.add(cone, cap, ...puffs);
  return { group, puffs };
}

function makeQuay(layout: Layout, palette: GamePalette) {
  const { clay, ink } = palette;
  const { sea, land, rows } = layout;
  const group = new THREE.Group();
  const deck = makeBlock(
    land.x1 - sea.x1,
    0.16,
    sea.z1 - sea.z0 + 0.6,
    { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: clay },
    0.04
  );
  deck.position.set((sea.x1 + land.x1) / 2, -0.1, (sea.z0 + sea.z1) / 2 + 0.3);
  const postGeometry = new THREE.CylinderGeometry(0.06, 0.07, 0.42, 8);
  const postMaterial = makeRisoMaterial({ color: ink, halftone: 0.3 });
  const createPost = (z: number) => {
    const post = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    post.position.set(sea.x1 + 0.2, 0.18, z);
    return post;
  };
  const posts = map([0.4, rows * 0.5, rows - 0.3], createPost);
  group.add(deck, ...posts);
  return group;
}

export function buildScenery(layout: Layout, palette: GamePalette) {
  const { clay, nila, sage } = palette;
  const { sea, land } = layout;
  const group = new THREE.Group();
  const plinth = makeBlock(land.x1 - land.x0 + 0.2, 0.5, sea.z1 - land.z0 + 1.0, { color: clay, halftone: 0.45 }, 0.15);
  plinth.position.set((land.x0 + land.x1) / 2, -1.1, (land.z0 + sea.z1 + 0.6) / 2);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(sea.x1 - sea.x0, sea.z1 - sea.z0 + 0.6),
    makeWaterMaterial(nila, palette.water, 0.94)
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set((sea.x0 + sea.x1) / 2, SEA_Y, (sea.z0 + sea.z1 + 0.6) / 2);
  water.receiveShadow = true;
  const back = slab(land.x0, land.x1, land.z0, sea.z0, GRASS);
  const left = slab(land.x0, sea.x0, sea.z0, sea.z1 + 0.6, GRASS);
  const volcano = makeVolcano(palette);
  volcano.group.position.set(land.x0 + 1.2, 0.04, land.z0 + 0.6);
  volcano.group.scale.setScalar(0.6);
  const createTree = ([x, z, height]: number[]) => {
    const tree = makeTree(sage, clay, height);
    tree.position.set(x, 0.04, z);
    return tree;
  };
  const trees = map(
    [
      [land.x0 + 0.5, sea.z0 + 1.2, 1.0],
      [land.x0 + 0.6, sea.z1 - 0.4, 1.15],
      [sea.x0 + 2.6, land.z0 + 0.5, 1.1],
      [sea.x1 - 1.2, land.z0 + 0.55, 0.95],
      [land.x1 - 0.5, land.z0 + 0.5, 1.2],
    ],
    createTree
  );
  const rockMaterial = makeRisoMaterial({ color: ROCK, halftone: 0.5 });
  const createRock = ([x, z]: number[], index: Index) => {
    const rock = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + index * 0.03), rockMaterial));
    rock.position.set(x, SEA_Y + 0.05, z);
    return rock;
  };
  const rocks = map(
    [
      [sea.x0 + 0.35, sea.z1 - 0.1],
      [sea.x1 - 0.4, sea.z0 + 0.3],
      [(sea.x0 + sea.x1) / 2, sea.z1 + 0.05],
    ],
    createRock
  );
  group.add(plinth, water, back, left, volcano.group, makeQuay(layout, palette), ...trees, ...rocks);
  const tick = (elapsed: number) => {
    const driftPuff = (
      { position, scale }: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>,
      index: number
    ) => {
      position.y = 1.9 + index * 0.28 + Math.sin(elapsed * 0.8 + index) * 0.05;
      scale.setScalar(1 + Math.sin(elapsed * 0.6 + index * 2) * 0.08);
    };
    return volcano.puffs.forEach(driftPuff);
  };
  return { group, tick };
}
