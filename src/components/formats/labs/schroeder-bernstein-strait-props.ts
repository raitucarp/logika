import * as THREE from "three";
import { forEach } from "lodash-es";

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Hull colours of each island's fleet: Ternate's in red and gold, Tidore's in green and white. */
export const FLEET = {
  ternate: { hull: 0xb83b2a, trim: 0xe6be5c, flag: 0xf2c94c },
  tidore: { hull: 0x1f6f5c, trim: 0xf3ead8, flag: 0xf3ead8 },
};

type Side = "ternate" | "tidore";

/**
 * A kora-kora seen small: a long narrow hull with raised bow and stern posts, a gold (or white) trim, an
 * outrigger float on each side on two booms, and a pennant. Its bow points along +z; `ghost` makes it faint.
 */
export function makeKoraKora(side: Side, isGhost = false) {
  const tone = FLEET[side];
  const group = new THREE.Group();
  const options = (color: number) => ({
    color,
    roughness: 0.6,
    transparent: isGhost,
    opacity: isGhost ? 0.35 : 1,
    depthWrite: !isGhost,
  });
  const hull = new THREE.MeshStandardMaterial(options(tone.hull));
  const trim = new THREE.MeshStandardMaterial(options(tone.trim));
  const wood = new THREE.MeshStandardMaterial(options(0x6b4a2b));
  const body = mesh(new THREE.CapsuleGeometry(0.075, 0.46, 4, 10), hull, 0, 0.05, 0);
  body.rotation.x = Math.PI / 2;
  body.scale.set(1, 1, 0.55);
  group.add(body, mesh(new THREE.BoxGeometry(0.1, 0.018, 0.5), trim, 0, 0.092, 0));
  const addRaisedPost = (side: number) => {
    const post = mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.2, 6), trim, 0, 0.14, side * 0.27);
    post.rotation.x = side * 0.45;
    group.add(post);
  };
  forEach([-1, 1], addRaisedPost);
  const addBoom = (z: number) => group.add(mesh(new THREE.BoxGeometry(0.5, 0.014, 0.018), wood, 0, 0.1, z));
  forEach([-0.12, 0.12], addBoom);
  const addOutriggerFloat = (side: number) => {
    const float = mesh(new THREE.CapsuleGeometry(0.02, 0.36, 3, 6), wood, side * 0.24, 0.04, 0);
    float.rotation.x = Math.PI / 2;
    group.add(float);
  };
  forEach([-1, 1], addOutriggerFloat);
  const pennant = mesh(
    new THREE.ConeGeometry(0.035, 0.12, 3),
    new THREE.MeshStandardMaterial(options(tone.flag)),
    0,
    0.26,
    -0.05
  );
  pennant.rotation.z = Math.PI / 2;
  group.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 5), wood, 0, 0.2, -0.05), pennant);
  if (side === "tidore") group.rotation.y = Math.PI;
  return group;
}

/** One berth: a short plank jetty with a mooring post, and a hit box (also lit on hover). */
export function makeBerth(plankMaterial: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const plank = mesh(new THREE.BoxGeometry(0.34, 0.04, 0.5), plankMaterial, 0, 0.06, 0);
  const post = mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 0.26, 8),
    new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.8 }),
    0.14,
    0.12,
    0
  );
  const hit = mesh(
    new THREE.BoxGeometry(0.7, 0.4, 1.3),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    0.15,
    0
  );
  group.add(plank, post, hit);
  return { group, plank, hit };
}

/** A red-and-white buoy that floats at a berth nobody takes. */
export function makeBuoy() {
  const group = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({
    color: 0xd9412b,
    emissive: 0x7a1a0c,
    emissiveIntensity: 0.4,
    roughness: 0.5,
  });
  const white = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.5 });
  group.add(mesh(new THREE.SphereGeometry(0.09, 14, 10), red, 0, 0.05, 0));
  group.add(mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.12, 10), white, 0, 0.16, 0));
  group.add(mesh(new THREE.ConeGeometry(0.035, 0.08, 10), red, 0, 0.26, 0));
  return group;
}

/** A dashed curve over the water from a boat's home berth to the berth it takes, drawn in its fleet's colour. */
export function makeRouteLine(from: THREE.Vector3, to: THREE.Vector3, bend: number, color: number) {
  const mid = from
    .clone()
    .lerp(to, 0.5)
    .add(new THREE.Vector3(bend, 0.18, 0));
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
  const line = new THREE.Line(
    geometry,
    new THREE.LineDashedMaterial({ color, dashSize: 0.08, gapSize: 0.05, transparent: true, opacity: 0 })
  );
  line.computeLineDistances();
  return { line, curve };
}

/** Plank material of each harbour (a fresh one per berth, so a hovered berth can glow alone). */
export const plankMaterial = () =>
  new THREE.MeshStandardMaterial({ color: 0xa8774a, roughness: 0.75, emissive: 0xffc04d, emissiveIntensity: 0 });
