import * as THREE from "three";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";
import type { SurfaceTextureSet, SharedSurfacePack } from "./types";

export interface BanyanMaterials extends BadgeMaterials {
  readonly bark: THREE.MeshStandardMaterial;
  readonly paleBark: THREE.MeshStandardMaterial;
  readonly leaf: THREE.MeshStandardMaterial;
  readonly leafDeep: THREE.MeshStandardMaterial;
  readonly grass: THREE.MeshStandardMaterial;
  readonly soil: THREE.MeshStandardMaterial;
  readonly stone: THREE.MeshStandardMaterial;
  readonly knotTeal: THREE.MeshStandardMaterial;
}

const textured = (
  { map, bumpMap, roughnessMap }: SurfaceTextureSet,
  bumpScale: number,
  roughness: number,
  color: number
) =>
  new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale,
    roughnessMap,
    roughness,
    color,
  });

/** The market materials plus the banyan's own: furrowed bark, glossy leaves, grass, soil and river stone. */
export function createBanyanMaterials(surface: SharedSurfacePack): BanyanMaterials {
  return {
    ...createBadgeMaterials(surface),
    bark: textured(surface.darkTeakPBR, 0.08, 0.92, 0x8a6a4c),
    paleBark: textured(surface.teakPBR, 0.06, 0.85, 0xc2a483),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f8a3c, roughness: 0.55, flatShading: true }),
    leafDeep: new THREE.MeshStandardMaterial({ color: 0x2f5f2a, roughness: 0.6, flatShading: true }),
    grass: new THREE.MeshStandardMaterial({ color: 0x5b8a3f, roughness: 0.9 }),
    soil: textured(surface.clayPBR, 0.05, 0.95, 0x7a5a3e),
    stone: new THREE.MeshStandardMaterial({ color: 0x8c8478, roughness: 0.9 }),
    knotTeal: new THREE.MeshStandardMaterial({
      color: 0x2bb3a3,
      roughness: 0.35,
      emissive: 0x0b4a44,
      emissiveIntensity: 0.35,
    }),
  };
}

/** A tapered limb from one point to another (thicker at `from`). */
export function limb(
  from: THREE.Vector3,
  to: THREE.Vector3,
  startRadius: number,
  endRadius: number,
  material: THREE.Material
) {
  const mesh = place(new THREE.CylinderGeometry(endRadius, startRadius, from.distanceTo(to), 10), material, 0, 0, 0);
  mesh.position.copy(from).lerp(to, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}

/** A knot: a slightly squashed sphere sitting on the wood. */
export function knotAt(vector: THREE.Vector3, radius: number, material: THREE.Material) {
  const mesh = place(new THREE.SphereGeometry(radius, 18, 12), material, vector.x, vector.y, vector.z);
  mesh.scale.set(1, 0.85, 1);
  return mesh;
}

/** A clump of leaves: three overlapping low-poly blobs. */
export function leafClump(vector: THREE.Vector3, size: number, materials: BanyanMaterials) {
  const { leaf, leafDeep } = materials;
  const group = new THREE.Group();
  group.add(
    place(new THREE.IcosahedronGeometry(size, 0), leaf, vector.x, vector.y, vector.z),
    place(
      new THREE.IcosahedronGeometry(size * 0.75, 0),
      leafDeep,
      vector.x + size * 0.6,
      vector.y - size * 0.2,
      vector.z + size * 0.2
    ),
    place(
      new THREE.IcosahedronGeometry(size * 0.7, 0),
      leaf,
      vector.x - size * 0.5,
      vector.y - size * 0.1,
      vector.z - size * 0.3
    )
  );
  return group;
}

/** The round teak pallet every part stands on, with a ring of grass on top. */
export function banyanPallet(materials: BanyanMaterials, radius = 0.45) {
  const { darkTeak, grass } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(radius, radius + 0.02, 0.05, 32), darkTeak, 0, 0.025, 0));
  group.add(place(new THREE.CylinderGeometry(radius - 0.05, radius - 0.04, 0.02, 32), grass, 0, 0.06, 0));
  return group;
}

/** Height of a pallet's grassy top; parts build from here. */
export const PALLET_TOP = 0.07;
