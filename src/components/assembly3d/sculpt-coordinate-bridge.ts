import * as THREE from "three";
import { forEach } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import {
  brassMaterial,
  ceramicMaterial,
  FIRST_COLORS,
  glazeMaterial,
  SECOND_COLORS,
  woodMaterial,
} from "./sculpt-coordinate-materials";

/** Add a mesh at a position with shadows on; returns the mesh for further tweaks. */
export function place<Value extends THREE.Mesh>(parent: THREE.Object3D, mesh: Value, x: number, y: number, z: number) {
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** A small teak raft that floats on the water; pieces stand on its top face (local y = 0.1). */
export function makeRaft(group: THREE.Group, surface: SharedSurfacePack, width: number, depth: number) {
  place(group, new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, depth), woodMaterial(surface.teakPBR)), 0, 0.05, 0);
  const rimMaterial = woodMaterial(surface.rattanPBR, 0xc9a35d);
  const placeRaftRim = (side: number) =>
    place(group, new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, 0.06), rimMaterial), 0, 0.12, (side * depth) / 2);
  forEach([-1, 1], placeRaftRim);
}

/** Step 1 · ⟨a, b⟩: a tall "first" post and a short "second" post joined by a one-way plank. */
export function makePairPosts(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  makeRaft(group, surface, 1.3, 0.62);
  const tall = place(
    group,
    new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.9, 20), ceramicMaterial(surface.amberCeramicPBR)),
    -0.42,
    0.55,
    0
  );
  const short = place(
    group,
    new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.5, 20), ceramicMaterial(surface.tealCeramicPBR)),
    0.42,
    0.35,
    0
  );
  place(
    group,
    new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), glazeMaterial(FIRST_COLORS[0])),
    -0.42,
    tall.position.y + 0.5,
    0
  );
  place(
    group,
    new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), glazeMaterial(SECOND_COLORS[0])),
    0.42,
    short.position.y + 0.3,
    0
  );

  const plank = place(
    group,
    new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.12), woodMaterial(surface.darkTeakPBR)),
    -0.02,
    0.5,
    0
  );
  plank.rotation.z = -0.32;
  const arrow = place(group, new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), brassMaterial()), 0.3, 0.38, 0);
  arrow.rotation.z = -Math.PI / 2 - 0.32;
  return group;
}

/** An open rattan crate (floor + four walls) used as the outer box of the nested chest. */
function makeCrate(surface: SharedSurfacePack, width: number, height: number, depth: number) {
  const crate = new THREE.Group();
  const material = woodMaterial(surface.rattanPBR, 0xd8b06a);
  const thickness = 0.04;
  place(crate, new THREE.Mesh(new THREE.BoxGeometry(width, thickness, depth), material), 0, thickness / 2, 0);
  const placeCrateFrontWall = (side: number) =>
    place(
      crate,
      new THREE.Mesh(new THREE.BoxGeometry(width, height, thickness), material),
      0,
      height / 2,
      (side * (depth - thickness)) / 2
    );
  forEach([-1, 1], placeCrateFrontWall);
  const placeCrateSideWall = (side: number) =>
    place(
      crate,
      new THREE.Mesh(new THREE.BoxGeometry(thickness, height, depth), material),
      (side * (width - thickness)) / 2,
      height / 2,
      0
    );
  forEach([-1, 1], placeCrateSideWall);
  return crate;
}

/** Step 2 · ⟨a, b⟩ = {{a}, {a, b}}: a crate holding a one-bead box and a two-bead box. */
export function makeNestedChest(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  makeRaft(group, surface, 1.36, 0.82);
  const crate = makeCrate(surface, 1.22, 0.36, 0.7);
  crate.position.y = 0.1;
  group.add(crate);

  const small = place(
    group,
    new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.34), ceramicMaterial(surface.amberCeramicPBR)),
    -0.33,
    0.26,
    0
  );
  const big = place(
    group,
    new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.4), ceramicMaterial(surface.tealCeramicPBR)),
    0.22,
    0.26,
    0
  );
  const beadGeometry = new THREE.SphereGeometry(0.1, 20, 16);
  const topY = small.position.y + 0.2;
  place(group, new THREE.Mesh(beadGeometry, glazeMaterial(FIRST_COLORS[0])), small.position.x, topY, 0);
  place(group, new THREE.Mesh(beadGeometry, glazeMaterial(FIRST_COLORS[0])), big.position.x - 0.15, topY, 0);
  place(group, new THREE.Mesh(beadGeometry, glazeMaterial(SECOND_COLORS[0])), big.position.x + 0.15, topY, 0);
  return group;
}
