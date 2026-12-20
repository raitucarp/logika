import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { mesh } from "./equinumerosity-feast-figures";
import { addAll } from "@/lib/three-add";

/** A lumbung, the Sasak rice barn: four posts, a wooden disc against rats, and the tall rounded thatch roof. */
function lumbung(x: number, z: number) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.7 });
  const thatch = new THREE.MeshStandardMaterial({ color: 0xa67c3d, roughness: 0.95 });
  const addBarnPost = ([screenX, size]: number[]) =>
    group.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), wood, screenX * 0.28, 0.35, size * 0.28));
  forEach(
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    addBarnPost
  );
  group.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), wood, 0, 0.72, 0));
  const roof = mesh(new THREE.SphereGeometry(0.5, 20, 14), thatch, 0, 1.15, 0);
  roof.scale.set(0.9, 1.25, 0.9);
  group.add(roof, mesh(new THREE.ConeGeometry(0.12, 0.28, 10), thatch, 0, 1.85, 0));
  group.position.set(x, 0, z);
  return group;
}

/** A berugaq: the open raised pavilion on four posts where Sasak families sit and talk. */
function berugaq(x: number, z: number) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.7 });
  const thatch = new THREE.MeshStandardMaterial({ color: 0xb08a4a, roughness: 0.95 });
  const addPavilionPost = ([screenX, size]: number[]) =>
    group.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), wood, screenX * 0.5, 0.45, size * 0.4));
  forEach(
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    addPavilionPost
  );
  group.add(mesh(new THREE.BoxGeometry(1.1, 0.06, 0.9), wood, 0, 0.4, 0));
  const roof = mesh(new THREE.ConeGeometry(0.95, 0.5, 4), thatch, 0, 1.15, 0);
  roof.rotation.y = Math.PI / 4;
  group.add(roof);
  group.position.set(x, 0, z);
  return group;
}

/**
 * The village yard in warm afternoon light: sandy ground, a round pandan mat with woven rings under the feast,
 * and behind it a lumbung, a berugaq and a low stone wall. `matR` is the mat's radius.
 */
export function addYard(scene: THREE.Scene, root: THREE.Group, mattingRadius: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x9a7a52, 1.7));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.5);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  const ground = mesh(
    new THREE.CircleGeometry(14, 48),
    new THREE.MeshStandardMaterial({ color: 0xd9c29a, roughness: 0.95 }),
    0,
    -0.005,
    0
  );
  ground.rotation.x = -Math.PI / 2;
  const material = mesh(
    new THREE.CylinderGeometry(mattingRadius, mattingRadius, 0.012, 64),
    new THREE.MeshStandardMaterial({ color: 0xd8b878, roughness: 0.85 }),
    0,
    0.003,
    0
  );
  root.add(ground, material);
  const weave = new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.85 });
  const addWovenRing = (index: number) => {
    const ring = mesh(new THREE.TorusGeometry(index * 0.45, 0.01, 4, 80), weave, 0, 0.011, 0);
    ring.rotation.x = Math.PI / 2;
    root.add(ring);
  };
  forEach(range(1, Math.floor(mattingRadius / 0.45) + 1), addWovenRing);
  const back = -mattingRadius - 1.4;
  const stone = new THREE.MeshStandardMaterial({ color: 0x9a9080, roughness: 0.95 });
  root.add(lumbung(-mattingRadius * 0.7, back), berugaq(mattingRadius * 0.75, back - 0.2));
  const createWallStone = (index: number) =>
    mesh(new THREE.BoxGeometry(0.9, 0.32, 0.22), stone, index * 0.95, 0.16, back - 1.0);
  addAll(root, ...map(range(-6, 7), createWallStone));
}
