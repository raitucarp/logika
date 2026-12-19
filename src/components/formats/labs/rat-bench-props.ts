import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";

/** Glass size: radius and height, and how full the tea stands. */
export const GLASS_R = 0.16;
export const GLASS_H = 0.42;
const TEA_H = 0.3;
export const GOLD = 0xe6b84a;

export const mesh = <M extends THREE.Material>(geo: THREE.BufferGeometry, mat: M, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/** A flat ring lying on the table, for hover and class highlights. */
export function makeRing(color: number, r: number) {
  const ring = mesh(new THREE.RingGeometry(r * 0.78, r, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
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
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const saucer = new THREE.MeshStandardMaterial({ color: 0xf6f0e2, roughness: 0.35 });
  addAll(
    body,
    mesh(new THREE.CylinderGeometry(GLASS_R * 1.45, GLASS_R * 1.25, 0.03, 28), saucer, 0, 0.015, 0),
    mesh(new THREE.CylinderGeometry(GLASS_R * 0.92, GLASS_R * 0.8, TEA_H, 28), tea, 0, 0.03 + TEA_H / 2, 0),
    mesh(new THREE.CylinderGeometry(GLASS_R, GLASS_R * 0.86, GLASS_H, 28, 1, true), glassMat, 0, 0.03 + GLASS_H / 2, 0)
  );
  const hit = mesh(new THREE.CylinderGeometry(GLASS_R * 1.5, GLASS_R * 1.5, GLASS_H + 0.1, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, GLASS_H / 2, 0);
  hit.userData.key = key;
  const ring = makeRing(GOLD, GLASS_R * 1.9);
  ring.position.y = 0.006;
  addAll(group, body, hit, ring);
  return { group, body, hit, ring, tea };
}

/** A low teak rack along z, holding one class of glasses: one rack, one rational number. */
export function makeTray(length: number) {
  const g = new THREE.Group();
  const weave = new THREE.MeshStandardMaterial({ color: 0xb07a44, roughness: 0.7, transparent: true, opacity: 0 });
  const rim = new THREE.MeshStandardMaterial({ color: 0x5e3a20, roughness: 0.7, transparent: true, opacity: 0 });
  addAll(g, mesh(new THREE.BoxGeometry(0.62, 0.025, length), weave, 0, -0.005, 0));
  forEach([-1, 1], (s) => addAll(g, mesh(new THREE.BoxGeometry(0.04, 0.05, length), rim, s * 0.31, 0.01, 0), mesh(new THREE.BoxGeometry(0.62, 0.05, 0.04), rim, 0, 0.01, (s * length) / 2)));
  return { group: g, mats: [weave, rim] };
}

/** Rows of clipped tea bushes on the slope behind the bench, the way Kayu Aro's gardens run along the contour. */
function teaRows(halfW: number) {
  const leaf = new THREE.MeshStandardMaterial({ color: 0x5f8f3e, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a7432, roughness: 0.9 });
  return map(range(3), (r) => {
    const row = mesh(new THREE.CapsuleGeometry(0.28, halfW * 2 + 2.6, 6, 12), r % 2 ? dark : leaf, 0, -0.35 + r * 0.32, -2.3 - r * 0.85);
    row.rotation.z = Math.PI / 2;
    return row;
  });
}

/**
 * The bench in warm morning light: a teak table on a terrace of the tea garden, the bush rows behind it, and the
 * blue cone of Gunung Kerinci far off.
 */
export function addBench(scene: THREE.Scene, root: THREE.Group, halfW: number, halfD: number) {
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7a52, 1.7));
  const sun = new THREE.DirectionalLight(0xfff0d6, 1.5);
  sun.position.set(2.5, 5, 3.5);
  scene.add(sun);
  const teak = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.6 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x5e3a20, roughness: 0.7 });
  const ground = mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: 0xc9b07a, roughness: 0.95 }), 0, -0.62, -4);
  ground.rotation.x = -Math.PI / 2;
  const kerinci = mesh(new THREE.ConeGeometry(4.5, 3.4, 40), new THREE.MeshStandardMaterial({ color: 0x8aa0b4, roughness: 0.95 }), 1.5, 1.0, -12);
  addAll(
    root,
    ground,
    kerinci,
    mesh(new THREE.BoxGeometry(halfW * 2, 0.08, halfD * 2), teak, 0, -0.04, 0),
    mesh(new THREE.BoxGeometry(halfW * 2 + 0.08, 0.05, halfD * 2 + 0.08), edge, 0, -0.1, 0),
    ...map([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) => mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), edge, sx * (halfW - 0.12), -0.37, sz * (halfD - 0.12))),
    ...teaRows(halfW)
  );
}
