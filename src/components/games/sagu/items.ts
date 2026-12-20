import * as THREE from "three";
import { times } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { ItemLook } from "./types";
import { addAll } from "@/lib/three-add";

type FishLook = "fish" | "grill";

/**
 * What a batch looks like on its way: a sago log, rasped pith, wet starch,
 * a sempe of papeda, yellow broth, a slab of sagu lempeng, a fish (raw or
 * grilled), a noken bag, or a stack of sempe for counts. Origin at the base;
 * each look has its own silhouette, not only its own colour.
 */

export const COLORS = {
  wood: "#7a4b2a",
  woodLight: "#b98a5a",
  thatch: "#9c7a45",
  bark: "#6b4a2b",
  pith: "#e6d7b5",
  starch: "#f4f1e6",
  papeda: "#ece6cf",
  clay: "#a55a35",
  broth: "#e2b33a",
  fish: "#8fa3a8",
  grill: "#5a3b26",
  noken: "#c98b3e",
};

const material = (color: string, halftone = 0.35) => makeRisoMaterial({ color, halftone, roughness: 0.75 });

const mesh = (geometry: THREE.BufferGeometry, color: string, y: number, halftone?: number) => {
  const mesh = new THREE.Mesh(geometry, material(color, halftone));
  mesh.position.y = y;
  return mesh;
};

/** A clay sempe (bowl), open at the top, with an optional filling. */
export function makeBowl(radius: number, fillColor: string | null, clay = COLORS.clay) {
  const group = new THREE.Group();
  const wall = mesh(
    new THREE.CylinderGeometry(radius, radius * 0.62, radius * 0.7, 14, 1, true),
    clay,
    radius * 0.35,
    0.45
  );
  wall.material.side = THREE.DoubleSide;
  const base = mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.03, 14), clay, 0.015);
  group.add(wall, base);
  if (fillColor)
    group.add(mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, 0.04, 14), fillColor, radius * 0.6, 0.15));
  return group;
}

const whenLog = () => {
  const log = mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.62, 10), COLORS.bark, 0.14);
  log.rotation.z = Math.PI / 2;
  const end = mesh(new THREE.CircleGeometry(0.12, 10), COLORS.pith, 0.14);
  end.rotation.y = Math.PI / 2;
  end.position.x = 0.315;
  return [log, end];
};
const whenPile = () => [mesh(new THREE.ConeGeometry(0.24, 0.26, 12), COLORS.pith, 0.13, 0.6)];
const whenLump = () => {
  const lump = mesh(new THREE.SphereGeometry(0.2, 14, 10), COLORS.starch, 0.12, 0.2);
  lump.scale.set(1, 0.6, 1);
  return [makeBowl(0.24, null, COLORS.woodLight), lump];
};
const whenBowl = () => [makeBowl(0.24, COLORS.papeda)];
const whenBroth = () => [makeBowl(0.24, COLORS.broth)];
const createBlock = (index: number) => {
  const block = makeBlock(0.34, 0.06, 0.22, { color: index % 2 ? "#d9b98a" : "#cfa874", halftone: 0.4 }, 0.03);
  block.position.y = index * 0.07;
  block.rotation.y = index * 0.25;
  return block;
};
const whenSlab = () => times(3, createBlock);
const whenFishOrGrill = (itemLook: FishLook) => {
  const color = itemLook === "fish" ? COLORS.fish : COLORS.grill;
  const body = mesh(new THREE.SphereGeometry(0.16, 12, 10), color, 0.12);
  body.scale.set(1.6, 0.6, 0.7);
  const tail = mesh(new THREE.ConeGeometry(0.1, 0.16, 4), color, 0.12);
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -0.3;
  return [body, tail];
};
const whenNoken = () => {
  const bag = mesh(new THREE.SphereGeometry(0.2, 12, 10), COLORS.noken, 0.2, 0.6);
  bag.scale.set(1, 1.1, 0.7);
  const strap = mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 16, Math.PI), COLORS.wood, 0.38);
  return [bag, strap];
};
const createBowl = (index: number) => {
  const bowl = makeBowl(0.18, index === 2 ? COLORS.papeda : null);
  bowl.position.y = index * 0.08;
  return bowl;
};
const whenStack = () => times(3, createBowl);

function parts(look: ItemLook): THREE.Object3D[] {
  return match(look)
    .with("log", whenLog)
    .with("pile", whenPile)
    .with("lump", whenLump)
    .with("bowl", whenBowl)
    .with("broth", whenBroth)
    .with("slab", whenSlab)
    .with("fish", "grill", whenFishOrGrill)
    .with("noken", whenNoken)
    .with("stack", whenStack)
    .exhaustive();
}

/** One batch, origin at its base. */
export function makeItem(look: ItemLook) {
  const group = new THREE.Group();
  addAll(group, ...parts(look));
  return shadowed(group);
}
