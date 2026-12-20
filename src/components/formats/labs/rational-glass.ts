import * as THREE from "three";
import { addAll } from "@/lib/three-add";

/** Glass size: radius and height, and how full the tea stands. */
export const GLASS_RADIUS = 0.16;

export const GLASS_HEIGHT = 0.42;

const TEA_HEIGHT = 0.3;

export const GOLD = 0xe6b84a;

export const mesh = <MeshMaterial extends THREE.Material>(
  geometry: THREE.BufferGeometry,
  material: MeshMaterial,
  x = 0,
  y = 0,
  z = 0
) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** A flat ring lying on the table, for hover and class highlights. */
export function makeRing(color: number, radius: number) {
  const ring = mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  return ring;
}

export interface GlassParts {
  readonly group: THREE.Group;
  readonly body: THREE.Group;
  readonly hit: THREE.Mesh;
  readonly ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly tea: THREE.MeshStandardMaterial;
}

/** A clear tea glass on a small saucer, filled with tea of colour `color`; `hit` is the invisible pick target. */
export function makeGlass(color: number, key: number): GlassParts {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const tea = new THREE.MeshStandardMaterial({ color, roughness: 0.25, emissive: color, emissiveIntensity: 0.12 });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.08,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const saucer = new THREE.MeshStandardMaterial({ color: 0xf6f0e2, roughness: 0.35 });
  addAll(
    body,
    mesh(new THREE.CylinderGeometry(GLASS_RADIUS * 1.45, GLASS_RADIUS * 1.25, 0.03, 28), saucer, 0, 0.015, 0),
    mesh(
      new THREE.CylinderGeometry(GLASS_RADIUS * 0.92, GLASS_RADIUS * 0.8, TEA_HEIGHT, 28),
      tea,
      0,
      0.03 + TEA_HEIGHT / 2,
      0
    ),
    mesh(
      new THREE.CylinderGeometry(GLASS_RADIUS, GLASS_RADIUS * 0.86, GLASS_HEIGHT, 28, 1, true),
      glassMaterial,
      0,
      0.03 + GLASS_HEIGHT / 2,
      0
    )
  );
  const hit = mesh(
    new THREE.CylinderGeometry(GLASS_RADIUS * 1.5, GLASS_RADIUS * 1.5, GLASS_HEIGHT + 0.1, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    GLASS_HEIGHT / 2,
    0
  );
  hit.userData.key = key;
  const ring = makeRing(GOLD, GLASS_RADIUS * 1.9);
  ring.position.y = 0.006;
  addAll(group, body, hit, ring);
  return { group, body, hit, ring, tea };
}
