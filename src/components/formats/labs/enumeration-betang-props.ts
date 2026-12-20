import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { mesh } from "./partial-function-beacon-props";
import { RAIL_HEIGHT, slab, WALL_HEIGHT } from "./enumeration-betang-props-helpers";

/** Distance between two bilik doors along the gallery, and the heights of the house (scene units). */
export const GAP = 0.45;
export const GROUND_Y = -0.9;
export const WALL_Z = -0.3;
const RIDGE = { y: 1.75, z: -0.2 };
const EAVE = { y: 1.25, z: 0.85 };
/** Where a door's number plaque and its turn badge sit (above the door, on the wall). */
export const TAG_Y = 0.36;
export const BADGE_Y = 0.86;
/** The line Tingang runs along, in front of the doors. */
export const RUN_Z = 0.28;

const standard = (color: number, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });

/** Morning over the Kahayan: soft sky light, a low sun, the riverbank and the brown, slow river. */
export function addRiverside(scene: THREE.Scene, root: THREE.Group, fogColor: number) {
  scene.fog = new THREE.Fog(fogColor, 6, 16);
  scene.add(new THREE.HemisphereLight(0xf3ead8, 0x4a5a3a, 1.1));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.5);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const bank = mesh(new THREE.PlaneGeometry(60, 5.2), standard(0x6f7d4a, 0.95), 0, GROUND_Y, -0.4);
  const river = mesh(
    new THREE.PlaneGeometry(60, 9),
    new THREE.MeshStandardMaterial({ color: 0x7a6440, roughness: 0.25, metalness: 0.1 }),
    0,
    GROUND_Y - 0.06,
    6.6
  );
  const layFlat = (mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
    mesh.rotation.x = -Math.PI / 2;
    root.add(mesh);
  };
  forEach([bank, river], layFlat);
}

/**
 * The endless betang: ironwood stilts, a plank floor with its open gallery and railing, the long back wall
 * of the bilik, and a two-sided shingle roof. `from`…`to` are door numbers; the house runs on past them into the mist.
 */
export function addLonghouse(house: THREE.Group, from: number, to: number) {
  const length = (to - from + 1) * GAP;
  const mid = ((from + to) / 2) * GAP;
  const ulin = standard(0x3b2a1e, 0.7);
  const plank = standard(0x9a6b3f);
  const wall = standard(0xb98e5c);
  const shingle = standard(0x4a3526, 0.9);
  const group = new THREE.Group();
  group.position.x = mid;
  group.add(mesh(new THREE.BoxGeometry(length, 0.06, 1.25), plank, 0, -0.03, 0.15));
  group.add(mesh(new THREE.BoxGeometry(length, WALL_HEIGHT, 0.06), wall, 0, WALL_HEIGHT / 2, WALL_Z));
  group.add(
    slab(length, shingle, RIDGE, EAVE, 0.05),
    slab(length, shingle, RIDGE, { y: EAVE.y, z: 2 * RIDGE.z - EAVE.z }, 0.05)
  );
  group.add(mesh(new THREE.BoxGeometry(length, 0.02, 0.02), ulin, 0, RAIL_HEIGHT, 0.75));
  house.add(group);
  const addStiltPair = (index: number) => {
    const addStilt = (z: number) =>
      house.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, -GROUND_Y, 8), ulin, index * GAP, GROUND_Y / 2, z));
    return forEach([WALL_Z, 0.7], addStilt);
  };
  forEach(range(from, to + 1, 2), addStiltPair);
  const addRailPost = (index: number) =>
    house.add(mesh(new THREE.BoxGeometry(0.02, RAIL_HEIGHT, 0.02), ulin, index * GAP + GAP / 2, RAIL_HEIGHT / 2, 0.75));
  forEach(range(from, to + 1), addRailPost);
}

/**
 * The notched ironwood log (the staircase) climbing steeply from the bank to the gallery edge in front of
 * door 0. It stays below the floor line, so seen from above it leads into door 0 without covering the row.
 */
export function addStair(house: THREE.Group) {
  const ulin = standard(0x3b2a1e, 0.7);
  const foot = new THREE.Vector3(0, GROUND_Y, 1.3);
  const top = new THREE.Vector3(0, -0.04, 0.8);
  const log = mesh(new THREE.CylinderGeometry(0.07, 0.08, foot.distanceTo(top), 10), ulin, 0, 0, 0);
  log.position.copy(foot).add(top).multiplyScalar(0.5);
  log.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(foot).normalize());
  house.add(log);
  const addStairNotch = (index: number) => {
    const vector = foot.clone().lerp(top, index / 6);
    house.add(mesh(new THREE.BoxGeometry(0.16, 0.025, 0.06), ulin, vector.x, vector.y + 0.05, vector.z));
  };
  forEach(range(1, 6), addStairNotch);
}

/**
 * One bilik door: a dark frame, a plank leaf (its own material, so it can glow under the pointer), a small
 * oil lamp above it, and an invisible pick target covering the door and its badge.
 */
export function makeDoor(x: number) {
  const group = new THREE.Group();
  group.position.set(x * GAP, 0, WALL_Z + 0.04);
  group.add(mesh(new THREE.BoxGeometry(0.34, 0.62, 0.02), standard(0x2e2018), 0, 0.31, 0));
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: x === 0 ? 0x8f3b2a : 0x7a5232,
    roughness: 0.8,
    emissive: 0xebc163,
    emissiveIntensity: 0,
  });
  group.add(mesh(new THREE.BoxGeometry(0.27, 0.55, 0.025), leafMaterial, 0, 0.29, 0.01));
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb347, emissiveIntensity: 0.05 });
  group.add(mesh(new THREE.SphereGeometry(0.04, 12, 8), lampMaterial, 0, 0.67, 0.05));
  const hit = mesh(
    new THREE.BoxGeometry(GAP * 0.98, 1.05, 0.5),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    0.5,
    0.2
  );
  hit.userData.key = x;
  group.add(hit);
  return { group, leafMaterial, lampMaterial, hit };
}

/** A small person: legs that swing, a body in a shirt or sarong colour, a head with dark or grey hair. */
export function makePerson(shirt: number, hair: number, isSeated = false) {
  const group = new THREE.Group();
  const skin = standard(0xb5835a);
  const createLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.035, 0.17, 0);
    pivot.add(mesh(new THREE.BoxGeometry(0.04, 0.17, 0.045), standard(0x2b2b33), 0, -0.085, 0));
    if (isSeated) pivot.rotation.x = -Math.PI / 2;
    group.add(pivot);
    return pivot;
  };
  const legs = map([-1, 1], createLeg);
  group.add(mesh(new THREE.BoxGeometry(0.13, 0.17, 0.08), standard(shirt), 0, 0.26, 0));
  group.add(mesh(new THREE.SphereGeometry(0.055, 14, 10), skin, 0, 0.4, 0));
  group.add(
    mesh(new THREE.SphereGeometry(0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), standard(hair), 0, 0.41, -0.005)
  );
  if (isSeated) group.position.y = -0.12;
  return { group, legs };
}
