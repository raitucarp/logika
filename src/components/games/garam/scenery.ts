import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { SALT } from "./pan-kit";
import type { Plan } from "./plan-types";
import { addAll } from "@/lib/three-add";

/**
 * Kalianget around the field (site frame, never framed by the camera): the
 * sandy shore, the Madura Strait behind, a wind pump turning by the top
 * dike, the long salt warehouse with sacks and a white heap, a perahu with
 * a striped sail, and cemara trees along the shore.
 */

const SAND = "#e6d3a8";
const TIMBER = "#6b4426";

/** A wind pump: a lattice of posts, a hub and six sails turning about the site z axis. */
function makeWindPump(palette: GamePalette) {
  const { paper, soga } = palette;
  const group = new THREE.Group();
  const wood = makeRisoMaterial({ color: TIMBER });
  const createLeg = (side: number) => {
    const leg = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.1, 6), wood));
    leg.position.set(side * 0.22, 1.05, 0);
    leg.rotation.z = side * 0.1;
    return leg;
  };
  const legs = map([-1, 1], createLeg);
  const spin = new THREE.Group();
  spin.position.set(0, 2.05, 0.12);
  const createSail = (index: number) => {
    const holder = new THREE.Group();
    holder.rotation.z = (index * Math.PI) / 3;
    const sail = makeBlock(0.16, 0.7, 0.03, { color: index % 2 ? paper : soga, halftone: 0.3 }, 0.01);
    sail.position.y = 0.12;
    holder.add(sail);
    return holder;
  };
  const sails = times(6, createSail);
  addAll(spin, ...sails);
  group.add(...legs, spin);
  return { group, spin };
}

const createSack = (index: number) => {
  const mesh = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.32, 8), makeRisoMaterial({ color: SALT, halftone: 0.3 }))
  );
  mesh.position.set(-0.8 + index * 0.36, 0.16, 0.85);
  return mesh;
};

/** The salt warehouse: a long timber shed under a pitched roof. */
function makeWarehouse(palette: GamePalette) {
  const group = new THREE.Group();
  const walls = makeBlock(2.4, 0.8, 1.2, { color: "#9a6a3c", halftone: 0.35 }, 0.04);
  const roofMaterial = makeRisoMaterial({ color: palette.clay, halftone: 0.4 });
  const createRoof = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.78), roofMaterial));
    mesh.position.set(0, 1.0, side * 0.31);
    mesh.rotation.x = side * 0.6;
    return mesh;
  };
  const roofs = map([-1, 1], createRoof);
  const sacks = times(3, createSack);
  const heap = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.6, 14), makeRisoMaterial({ color: SALT, halftone: 0.2 }))
  );
  heap.position.set(1.0, 0.3, 1.0);
  group.add(walls, ...roofs, ...sacks, heap);
  return group;
}

/** A perahu with a striped sail. */
function makeBoat(palette: GamePalette) {
  const { nila, gold } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(1.7, 0.24, 0.48, { color: nila, halftone: 0.35 }, 0.2);
  const mast = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), makeRisoMaterial({ color: TIMBER }))
  );
  mast.position.y = 0.85;
  const sail = makeBlock(0.7, 0.9, 0.03, { color: gold, halftone: 0.3 }, 0.01);
  sail.position.set(0.25, 0.45, 0);
  group.add(hull, mast, sail);
  return group;
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(plan: Plan, palette: GamePalette) {
  const { nila, water, sage, clay } = palette;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = plan.ground;
  const ground = makeBlock(x1 - x0 + 3, 0.3, z1 - z0 + 2, { color: SAND, halftone: 0.3 }, 0.2);
  ground.position.set((x0 + x1) / 2, -0.62, (z0 + z1) / 2 + 0.6);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), makeWaterMaterial(nila, water, 0.95));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set((x0 + x1) / 2, -0.55, z0 - 30.3);
  const pump = makeWindPump(palette);
  pump.group.position.set(x0 + 0.5, -0.32, z0 + 0.2);
  const shed = makeWarehouse(palette);
  shed.position.set(x1 - 1.2, -0.32, z0 - 0.4);
  const boat = makeBoat(palette);
  boat.position.set((x0 + x1) / 2, -0.55, z0 - 2.2);
  const createTree = ([x, z, height]: number[]) => {
    const tree = makeTree(sage, clay, height);
    tree.position.set(x, -0.32, z);
    return tree;
  };
  const trees = map(
    [
      [x0 - 0.6, z0 - 1.0, 1.6],
      [x1 + 0.4, z0 + 1.4, 1.4],
      [x0 + 2.4, z0 - 1.3, 1.8],
    ],
    createTree
  );
  group.add(ground, sea, pump.group, shed, boat, ...trees);
  group.traverse(setNoFrame);

  const tick = (deltaSeconds: number, elapsed: number) => {
    pump.spin.rotation.z -= deltaSeconds * 0.9;
    boat.position.y = -0.55 + Math.sin(elapsed * 1.1) * 0.04;
    boat.rotation.z = Math.sin(elapsed * 0.8) * 0.04;
    boat.position.x = (x0 + x1) / 2 + Math.sin(elapsed * 0.15) * 1.2;
  };
  return { group, tick };
}
