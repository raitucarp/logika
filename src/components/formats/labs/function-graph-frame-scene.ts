import * as THREE from "three";
import { forEach } from "lodash-es";
import type { FunctionGraphMember } from "@/data/schema/function-graphs-lab";
import { BASE_Y, buildCloth, type ClothRig } from "./function-graph-frame-cloth";
import { CELL, HEM } from "./function-graph-frame-texture";

export interface FrameRig extends ClothRig {
  readonly canting: THREE.Group;
  readonly lamp: THREE.PointLight;
  readonly bulbMaterial: THREE.MeshStandardMaterial;
  /** Eased light-test level 0 → 1. */
  glow: number;
  /** Seconds since the canting last dropped wax (drives the dip). */
  dipAt: number;
  lastFocus: string | null;
}

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1c14, 0.85));
  const sun = new THREE.DirectionalLight(0xffe0b0, 1.5);
  sun.position.set(3, 6, 5);
  scene.add(sun);
}

/** The gawangan: two bamboo posts and a top rail the cloth hangs from, on a pandan floor mat. */
function addGawangan(root: THREE.Group, width: number, top: number) {
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.55 });
  const node = new THREE.MeshStandardMaterial({ color: 0x8a7434, roughness: 0.6 });
  const span = width + 0.5;
  const addBambooPost = (x: number) => {
    root.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, top + 0.15, 14), bamboo, x, (top + 0.15) / 2, 0));
    const addBambooNode = (y: number) => {
      if (y < top) root.add(mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 14), node, x, y, 0));
    };
    forEach([0.6, 1.4, 2.2], addBambooNode);
    root.add(mesh(new THREE.BoxGeometry(0.12, 0.06, 0.7), bamboo, x, 0.03, 0));
  };
  forEach([-span / 2, span / 2], addBambooPost);
  const rail = mesh(new THREE.CylinderGeometry(0.045, 0.045, span + 0.2, 14), bamboo, 0, top, 0);
  rail.rotation.z = Math.PI / 2;
  const floor = mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 0.03, 48),
    new THREE.MeshStandardMaterial({ color: 0xcfb27a, roughness: 0.9 }),
    0,
    -0.015,
    0.4
  );
  root.add(rail, floor);
}

/** The canting: a bamboo handle, a small copper bowl of wax, and a thin spout. */
function makeCanting() {
  const group = new THREE.Group();
  const handle = mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.62, 10),
    new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.55 }),
    0,
    0.36,
    0.12
  );
  handle.rotation.x = -0.45;
  const copper = new THREE.MeshStandardMaterial({ color: 0xc57a3c, roughness: 0.3, metalness: 0.8 });
  const bowl = mesh(new THREE.SphereGeometry(0.075, 18, 12), copper, 0, 0.08, 0);
  const spout = mesh(new THREE.ConeGeometry(0.016, 0.12, 10), copper, 0, -0.01, 0);
  spout.rotation.x = Math.PI;
  group.add(handle, bowl, spout);
  return group;
}

/** A wajan of molten wax on a clay anglo at the foot of the frame. */
function addStove(root: THREE.Group, x: number) {
  const clay = new THREE.MeshStandardMaterial({ color: 0x9c4f2e, roughness: 0.8 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.4, metalness: 0.7 });
  const wax = new THREE.MeshStandardMaterial({
    color: 0x9a5b22,
    roughness: 0.25,
    emissive: 0x5a2a08,
    emissiveIntensity: 0.4,
  });
  root.add(
    mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.3, 20), clay, x, 0.15, 0.9),
    mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.1, 20), iron, x, 0.35, 0.9),
    mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 20), wax, x, 0.39, 0.9)
  );
}

/** Builds the workshop corner: lights, gawangan, the cloth grid, the stove, the canting and the lamp behind the cloth. */
export function buildFrameScene(
  scene: THREE.Scene,
  root: THREE.Group,
  domain: FunctionGraphMember[],
  codomain: FunctionGraphMember[]
): FrameRig {
  addLights(scene);
  const cloth = buildCloth(root, domain, codomain);
  const top = BASE_Y - CELL / 2 - HEM + codomain.length * CELL + HEM * 2 + 0.05;
  addGawangan(root, cloth.width, top);
  addStove(root, cloth.width / 2 + 0.55);

  const bulbMaterial = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffc861, emissiveIntensity: 0.1 });
  const bulb = mesh(
    new THREE.SphereGeometry(0.12, 18, 12),
    bulbMaterial,
    0,
    BASE_Y + (codomain.length * CELL) / 2,
    -1.1
  );
  const lamp = new THREE.PointLight(0xffd58a, 0, 6, 1.4);
  lamp.position.copy(bulb.position);
  const canting = makeCanting();
  canting.position.set(cloth.width / 2 + 0.55, 0.6, 0.9);
  root.add(bulb, lamp, canting);
  return { ...cloth, canting, lamp, bulbMaterial, glow: 0, dipAt: -10, lastFocus: null };
}
