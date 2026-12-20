import * as THREE from "three";
import { map } from "lodash-es";

export const TOP = 0.0;

export function addLights(scene: THREE.Scene) {
  scene.fog = new THREE.Fog(0x2a1d14, 6, 14);
  scene.add(new THREE.HemisphereLight(0xf4e2c4, 0x2a1a10, 0.9));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.3);
  sun.position.set(-3, 5, 3);
  scene.add(sun);
}

/** The house on stilts: plank floor, a woven bamboo wall with a window of evening light, the low writing table. */
export function addRoom(root: THREE.Group) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.8 });
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.1, 6),
    new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 })
  );
  floor.position.set(0, -0.55, 0);
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(8, 3.4, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xb08a55, roughness: 0.95 })
  );
  wall.position.set(0, 1.1, -2.3);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ color: 0xf2b56b }));
  glass.position.set(1.6, 1.3, -2.24);
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 2.2), wood);
  table.position.set(0, TOP - 0.05, 0.02);
  const createLeg = ([x, z]: number[]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.1), wood);
    leg.position.set(x, -0.3, z);
    return leg;
  };
  const legs = map(
    [
      [-1.65, -0.95],
      [1.65, -0.95],
      [-1.65, 0.99],
      [1.65, 0.99],
    ],
    createLeg
  );
  root.add(floor, wall, glass, table, ...legs);
}

/** A clay oil lamp (pelita) at the corner of the table; its flame is a small warm light. */
export function addLamp(root: THREE.Group) {
  const clay = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.13, 0.1, 16),
    new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.7 })
  );
  clay.position.set(-1.55, TOP + 0.05, -0.85);
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffc46b })
  );
  flame.position.set(-1.55, TOP + 0.16, -0.85);
  const lamp = new THREE.PointLight(0xffb347, 1.2, 4);
  lamp.position.copy(flame.position);
  root.add(clay, flame, lamp);
  return lamp;
}
