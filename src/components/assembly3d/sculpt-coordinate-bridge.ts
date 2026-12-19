import * as THREE from "three";
import { forEach } from "lodash-es";
import type { PBRTextureSet, SharedPBRPack } from "./types";

/** Colours shared by the coordinate-bridge pieces: first coordinates warm, second coordinates cool. */
export const FIRST_COLORS = [0xe8673f, 0xe0a930];
export const SECOND_COLORS = [0x14a39a, 0x2f8fc0, 0x5ec9b4];

export const woodMat = ({ map, bumpMap, roughnessMap }: PBRTextureSet, color = 0xffffff) =>
  new THREE.MeshStandardMaterial({
    map, bumpMap, bumpScale: 0.04, roughnessMap, roughness: 0.6, color,
  });

export const ceramicMat = ({ map, bumpMap, roughnessMap }: PBRTextureSet) =>
  new THREE.MeshPhysicalMaterial({
    map, bumpMap, bumpScale: 0.02, roughnessMap, roughness: 0.2, clearcoat: 0.9,
  });

export const glazeMat = (color: number) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, clearcoat: 1.0, metalness: 0.05 });

export const brassMat = () => new THREE.MeshStandardMaterial({ color: 0xe2b652, roughness: 0.24, metalness: 0.82 });

/** Add a mesh at a position with shadows on; returns the mesh for further tweaks. */
export function place<T extends THREE.Mesh>(parent: THREE.Object3D, mesh: T, x: number, y: number, z: number) {
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** A small teak raft that floats on the water; pieces stand on its top face (local y = 0.1). */
export function makeRaft(group: THREE.Group, pbr: SharedPBRPack, w: number, d: number) {
  place(group, new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), woodMat(pbr.teakPBR)), 0, 0.05, 0);
  const rimMat = woodMat(pbr.rattanPBR, 0xc9a35d);
  forEach([-1, 1], (side) =>
    place(group, new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 0.06), rimMat), 0, 0.12, (side * d) / 2)
  );
}

/** Step 1 · ⟨a, b⟩: a tall "first" post and a short "second" post joined by a one-way plank. */
export function makePairPosts(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  makeRaft(group, pbr, 1.3, 0.62);
  const tall = place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.9, 20), ceramicMat(pbr.amberCeramicPBR)), -0.42, 0.55, 0);
  const short = place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.5, 20), ceramicMat(pbr.tealCeramicPBR)), 0.42, 0.35, 0);
  place(group, new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), glazeMat(FIRST_COLORS[0])), -0.42, tall.position.y + 0.5, 0);
  place(group, new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), glazeMat(SECOND_COLORS[0])), 0.42, short.position.y + 0.3, 0);

  const plank = place(group, new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.12), woodMat(pbr.darkTeakPBR)), -0.02, 0.5, 0);
  plank.rotation.z = -0.32;
  const arrow = place(group, new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), brassMat()), 0.3, 0.38, 0);
  arrow.rotation.z = -Math.PI / 2 - 0.32;
  return group;
}

/** An open rattan crate (floor + four walls) used as the outer box of the nested chest. */
function makeCrate(pbr: SharedPBRPack, w: number, h: number, d: number) {
  const crate = new THREE.Group();
  const mat = woodMat(pbr.rattanPBR, 0xd8b06a);
  const t = 0.04;
  place(crate, new THREE.Mesh(new THREE.BoxGeometry(w, t, d), mat), 0, t / 2, 0);
  forEach([-1, 1], (side) => place(crate, new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat), 0, h / 2, (side * (d - t)) / 2));
  forEach([-1, 1], (side) => place(crate, new THREE.Mesh(new THREE.BoxGeometry(t, h, d), mat), (side * (w - t)) / 2, h / 2, 0));
  return crate;
}

/** Step 2 · ⟨a, b⟩ = {{a}, {a, b}}: a crate holding a one-bead box and a two-bead box. */
export function makeNestedChest(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  makeRaft(group, pbr, 1.36, 0.82);
  const crate = makeCrate(pbr, 1.22, 0.36, 0.7);
  crate.position.y = 0.1;
  group.add(crate);

  const small = place(group, new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.34), ceramicMat(pbr.amberCeramicPBR)), -0.33, 0.26, 0);
  const big = place(group, new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.4), ceramicMat(pbr.tealCeramicPBR)), 0.22, 0.26, 0);
  const beadGeo = new THREE.SphereGeometry(0.1, 20, 16);
  const topY = small.position.y + 0.2;
  place(group, new THREE.Mesh(beadGeo, glazeMat(FIRST_COLORS[0])), small.position.x, topY, 0);
  place(group, new THREE.Mesh(beadGeo, glazeMat(FIRST_COLORS[0])), big.position.x - 0.15, topY, 0);
  place(group, new THREE.Mesh(beadGeo, glazeMat(SECOND_COLORS[0])), big.position.x + 0.15, topY, 0);
  return group;
}
