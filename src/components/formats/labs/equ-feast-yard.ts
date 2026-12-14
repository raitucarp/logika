import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { mesh } from "./equ-feast-figures";
import { addAll } from "@/lib/three-add";

/** A lumbung, the Sasak rice barn: four posts, a wooden disc against rats, and the tall rounded thatch roof. */
function lumbung(x: number, z: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.7 });
  const thatch = new THREE.MeshStandardMaterial({ color: 0xa67c3d, roughness: 0.95 });
  forEach([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) => g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), wood, sx * 0.28, 0.35, sz * 0.28)));
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), wood, 0, 0.72, 0));
  const roof = mesh(new THREE.SphereGeometry(0.5, 20, 14), thatch, 0, 1.15, 0);
  roof.scale.set(0.9, 1.25, 0.9);
  g.add(roof, mesh(new THREE.ConeGeometry(0.12, 0.28, 10), thatch, 0, 1.85, 0));
  g.position.set(x, 0, z);
  return g;
}

/** A berugaq: the open raised pavilion on four posts where Sasak families sit and talk. */
function berugaq(x: number, z: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.7 });
  const thatch = new THREE.MeshStandardMaterial({ color: 0xb08a4a, roughness: 0.95 });
  forEach([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) => g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), wood, sx * 0.5, 0.45, sz * 0.4)));
  g.add(mesh(new THREE.BoxGeometry(1.1, 0.06, 0.9), wood, 0, 0.4, 0));
  const roof = mesh(new THREE.ConeGeometry(0.95, 0.5, 4), thatch, 0, 1.15, 0);
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  g.position.set(x, 0, z);
  return g;
}

/**
 * The village yard in warm afternoon light: sandy ground, a round pandan mat with woven rings under the feast,
 * and behind it a lumbung, a berugaq and a low stone wall. `matR` is the mat's radius.
 */
export function addYard(scene: THREE.Scene, root: THREE.Group, matR: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x9a7a52, 1.7));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.5);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  const ground = mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshStandardMaterial({ color: 0xd9c29a, roughness: 0.95 }), 0, -0.005, 0);
  ground.rotation.x = -Math.PI / 2;
  const mat = mesh(new THREE.CylinderGeometry(matR, matR, 0.012, 64), new THREE.MeshStandardMaterial({ color: 0xd8b878, roughness: 0.85 }), 0, 0.003, 0);
  root.add(ground, mat);
  const weave = new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.85 });
  forEach(range(1, Math.floor(matR / 0.45) + 1), (k) => {
    const ring = mesh(new THREE.TorusGeometry(k * 0.45, 0.01, 4, 80), weave, 0, 0.011, 0);
    ring.rotation.x = Math.PI / 2;
    root.add(ring);
  });
  const back = -matR - 1.4;
  const stone = new THREE.MeshStandardMaterial({ color: 0x9a9080, roughness: 0.95 });
  root.add(lumbung(-matR * 0.7, back), berugaq(matR * 0.75, back - 0.2));
  addAll(root, ...map(range(-6, 7), (i) => mesh(new THREE.BoxGeometry(0.9, 0.32, 0.22), stone, i * 0.95, 0.16, back - 1.0)));
}
