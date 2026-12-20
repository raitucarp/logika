import * as THREE from "three";
import { times } from "lodash-es";
import type { MirrorMaterials } from "./sculpt-mirror-materials";

/** Small mesh factory: positioned, shadow-casting. */
export function place(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x: number,
  y: number,
  z: number
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Part 1: a teak shelf of lontar scrolls and boxes nested inside boxes (sets whose members are sets). */
export function makeNestedShelf(materials: MirrorMaterials) {
  const { darkTeak, teak, glass, gold, coral, rattan } = materials;
  const group = new THREE.Group();
  const postGeometry = new THREE.BoxGeometry(0.08, 1.05, 0.4);
  const boardGeometry = new THREE.BoxGeometry(1.2, 0.06, 0.42);
  const placeShelfBoard = (y: number) => place(boardGeometry, teak, 0, y, 0);
  group.add(
    place(postGeometry, darkTeak, -0.56, 0.525, 0),
    place(postGeometry, darkTeak, 0.56, 0.525, 0),
    ...[0.03, 0.52, 1.02].map(placeShelfBoard)
  );

  const outer = place(new THREE.BoxGeometry(0.4, 0.4, 0.34), glass, -0.24, 0.26, 0);
  const middle = place(new THREE.BoxGeometry(0.25, 0.25, 0.21), glass, -0.24, 0.26, 0);
  const inner = place(new THREE.BoxGeometry(0.1, 0.1, 0.1), gold, -0.24, 0.26, 0);
  const lone = place(new THREE.SphereGeometry(0.09, 20, 16), coral, 0.3, 0.15, 0.02);
  group.add(outer, middle, inner, lone);

  const scrollGeometry = new THREE.CylinderGeometry(0.055, 0.055, 0.46, 16);
  const createMesh = (index: number) => {
    const mesh = place(
      scrollGeometry,
      index === 1 ? rattan : teak,
      -0.2 + index * 0.2,
      0.61 + (index % 2) * 0.06,
      0.02
    );
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  group.add(...times(3, createMesh));
  return group;
}

/** Part 2: an oval mirror whose frame repeats inside itself (a set that seems to contain itself). */
export function makeSelfMirror(materials: MirrorMaterials) {
  const { clay, gold, silver, darkTeak } = materials;
  const group = new THREE.Group();
  group.add(
    place(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 32), clay, 0, 0.07, 0),
    place(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), gold, 0, 0.35, 0)
  );

  const face = new THREE.Group();
  face.position.set(0, 0.98, 0);
  face.scale.set(1, 1.28, 1);
  const glass = place(new THREE.CircleGeometry(0.44, 48), silver, 0, 0, 0.012);
  const backing = place(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 48), darkTeak, 0, 0, -0.01);
  backing.rotation.x = Math.PI / 2;
  const frameGeometry = new THREE.TorusGeometry(0.46, 0.035, 14, 56);
  const createRing = (index: number) => {
    const ring = place(frameGeometry, gold, 0, 0, 0.02 + index * 0.012);
    ring.scale.setScalar(Math.pow(0.68, index));
    return ring;
  };
  face.add(glass, backing, ...times(4, createRing));
  group.add(face);
  return group;
}
