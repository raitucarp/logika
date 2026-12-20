import * as THREE from "three";
import { forEach, range } from "lodash-es";

/** Drawer cell size, depth and how far an open drawer slides out (scene units). */
export const CELL_WIDTH = 0.46;
export const CELL_HEIGHT = 0.32;
export const DEPTH = 0.5;
export const OPEN = 0.4;
export const PLINTH = 0.16;

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Dried herbs: a heap of small irregular lumps of one colour inside a box of width w. */
export function herbHeap(color: number, width: number, depth: number, seed: number, count = 7) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true });
  const addHerbLump = (index: number) => {
    const radius = 0.025 + ((seed + index * 3) % 4) * 0.006;
    const lump = mesh(
      new THREE.DodecahedronGeometry(radius, 0),
      material,
      ((index % 4) / 3 - 0.5) * width * 0.7,
      radius * 0.8,
      (Math.floor(index / 4) - 0.5) * depth * 0.45
    );
    lump.rotation.set(index, seed + index, 0);
    group.add(lump);
  };
  forEach(range(count), addHerbLump);
  return group;
}

/** Herb colours: chrysanthemum, ginseng, wolfberry, cinnamon, mint, liquorice. */
export const HERBS = [0xe8c14e, 0xd9c08f, 0xc0392b, 0x8a4b2a, 0x5f8f4e, 0xb88a4a];

export interface DrawerMeshes {
  readonly group: THREE.Group;
  readonly front: THREE.Mesh;
  readonly frontMaterial: THREE.MeshStandardMaterial;
  readonly herbs: THREE.Group;
  readonly dividers: THREE.Group;
}

/** One drawer: a carved front with a brass ring pull and a paper slip, an open box behind it, herbs, and (hidden) the inner dividers. */
export function makeDrawer(
  wood: THREE.Material,
  inner: THREE.Material,
  brass: THREE.Material,
  paper: THREE.Material,
  compartments: number,
  seed: number
): DrawerMeshes {
  const group = new THREE.Group();
  const width = CELL_WIDTH - 0.04;
  const height = CELL_HEIGHT - 0.04;
  const frontMaterial = new THREE.MeshStandardMaterial({
    color: 0x8a5a33,
    roughness: 0.6,
    emissive: 0xffb84d,
    emissiveIntensity: 0,
  });
  const front = mesh(new THREE.BoxGeometry(width, height, 0.03), frontMaterial, 0, 0, 0);
  const ring = mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 18), brass, 0, -height * 0.22, 0.03);
  group.add(front, ring, mesh(new THREE.BoxGeometry(0.03, 0.02, 0.02), brass, 0, -height * 0.22 + 0.03, 0.02));
  group.add(mesh(new THREE.PlaneGeometry(width * 0.5, height * 0.3), paper, 0, height * 0.18, 0.016));
  const boxWidth = width - 0.03;
  const boxDepth = DEPTH - 0.06;
  group.add(mesh(new THREE.BoxGeometry(boxWidth, 0.012, boxDepth), inner, 0, -height / 2 + 0.01, -boxDepth / 2));
  const addSide = (side: number) =>
    group.add(
      mesh(
        new THREE.BoxGeometry(0.012, height * 0.7, boxDepth),
        wood,
        (side * boxWidth) / 2,
        -height * 0.15,
        -boxDepth / 2
      )
    );
  forEach([-1, 1], addSide);
  group.add(mesh(new THREE.BoxGeometry(boxWidth, height * 0.7, 0.012), wood, 0, -height * 0.15, -boxDepth));

  const herbs = herbHeap(HERBS[seed % HERBS.length], boxWidth, boxDepth, seed);
  herbs.position.set(0, -height / 2 + 0.016, -boxDepth / 2);
  const dividers = new THREE.Group();
  const addDividers = (compartmentIndex: number) =>
    dividers.add(
      mesh(
        new THREE.BoxGeometry(0.01, height * 0.5, boxDepth),
        wood,
        -boxWidth / 2 + (compartmentIndex * boxWidth) / compartments,
        -height * 0.25,
        -boxDepth / 2
      )
    );
  forEach(range(1, compartments), addDividers);
  const addCompartmentHerbs = (compartmentIndex: number) => {
    const heap = herbHeap(
      HERBS[(seed + compartmentIndex + 1) % HERBS.length],
      boxWidth / compartments,
      boxDepth,
      seed + compartmentIndex,
      4
    );
    heap.scale.set(0.6, 1, 1);
    heap.position.set(
      -boxWidth / 2 + ((compartmentIndex + 0.5) * boxWidth) / compartments,
      -height / 2 + 0.016,
      -boxDepth / 2
    );
    dividers.add(heap);
  };
  forEach(range(compartments), addCompartmentHerbs);
  dividers.visible = false;
  group.add(herbs, dividers);
  return { group, front, frontMaterial, herbs, dividers };
}

/** Where compartment k of a drawer sits along its width (drawer-local x). */
export const compartmentX = (compartment: number, compartments: number) => {
  const boxWidth = CELL_WIDTH - 0.07;
  return -boxWidth / 2 + ((compartment + 0.5) * boxWidth) / compartments;
};
