import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { mesh } from "./red-bank-props";
import { LANE_Z } from "./count-lane-props";

/** Sunlight, the sandy ground, the brick lane, the lake of Setu Babakan behind the houses, and a few trees. */
export function addKampung(scene: THREE.Scene, root: THREE.Group, width: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x9a7a55, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.5);
  sun.position.set(2, 5, 4);
  scene.add(sun);
  const groundWidth = width + 3;
  root.add(
    mesh(
      new THREE.BoxGeometry(groundWidth, 0.08, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xe2c99a, roughness: 0.95 }),
      0,
      -0.04,
      0.2
    )
  );
  root.add(
    mesh(
      new THREE.BoxGeometry(groundWidth, 0.02, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xc98b5e, roughness: 0.85 }),
      0,
      0.01,
      LANE_Z
    )
  );
  root.add(
    mesh(
      new THREE.BoxGeometry(groundWidth, 0.02, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x7fb6c4, roughness: 0.2, metalness: 0.1 }),
      0,
      -0.01,
      -1.55
    )
  );
  const leaf = new THREE.MeshStandardMaterial({ color: 0x4f8a45, roughness: 0.8 });
  const trunk = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.8 });
  const plantTree = (index: number) => {
    const x = index * (groundWidth / 5) + 0.3;
    root.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 6), trunk, x, 0.25, -0.9));
    root.add(mesh(new THREE.SphereGeometry(0.26, 10, 8), leaf, x, 0.62, -0.9));
  };
  forEach(range(-2, 3), plantTree);
}
