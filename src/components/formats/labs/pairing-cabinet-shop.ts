import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { CELL_HEIGHT, CELL_WIDTH, DEPTH, PLINTH, mesh } from "./pairing-cabinet-props";

/** A lidded porcelain herb jar standing at (x, y, z). */
function jar(color: number, x: number, y: number, z: number, radius = 0.12) {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.05 });
  const glaze = new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.3 });
  group.add(mesh(new THREE.SphereGeometry(radius, 20, 14), body, 0, radius, 0));
  group.add(mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.7, radius * 0.45, 18), glaze, 0, radius * 2, 0));
  group.add(mesh(new THREE.SphereGeometry(radius * 0.3, 12, 8), body, 0, radius * 2.3, 0));
  group.position.set(x, y, z);
  return group;
}

/** A plank shelf on the wall with three jars, centred at x. */
function wallShelf(x: number, y: number, wood: THREE.Material) {
  const group = new THREE.Group();
  group.add(mesh(new THREE.BoxGeometry(0.9, 0.04, 0.26), wood, 0, 0, 0));
  const addSide = (side: number) =>
    group.add(mesh(new THREE.BoxGeometry(0.03, 0.14, 0.2), wood, side * 0.36, -0.08, -0.02));
  forEach([-1, 1], addSide);
  const addColor = (color: number, index: number) =>
    group.add(jar(color, (index - 1) * 0.28, 0.02, 0, 0.09 + (index % 2) * 0.02));
  forEach([0x2f5d8a, 0xa8432f, 0x3f7a5f], addColor);
  group.position.set(x, y, -DEPTH / 2 + 0.05);
  return group;
}

/**
 * Engkong Liong's shop by day: warm lamp light, a lime-washed wall with a teak skirting, two wall shelves
 * of porcelain jars, a cream-and-terracotta tiled floor, and the teak carcass of the cabinet.
 */
export function addShop(scene: THREE.Scene, root: THREE.Group, size: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x8a6a4a, 1.6));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
  key.position.set(2, 4, 5);
  const lamp = new THREE.PointLight(0xffc98a, 6, 8, 1.2);
  lamp.position.set(-1.6, 2.6, 1.6);
  scene.add(key, lamp);

  const wall = mesh(
    new THREE.PlaneGeometry(12, 6),
    new THREE.MeshStandardMaterial({ color: 0xefe0c4, roughness: 0.95 }),
    0,
    3,
    -DEPTH / 2 - 0.02
  );
  const teak = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.6 });
  const skirting = mesh(new THREE.BoxGeometry(12, 0.5, 0.03), teak, 0, 0.25, -DEPTH / 2 - 0.005);
  const floor = mesh(
    new THREE.PlaneGeometry(12, 6),
    new THREE.MeshStandardMaterial({ color: 0xd9a27c, roughness: 0.8 }),
    0,
    0,
    2.5
  );
  floor.rotation.x = -Math.PI / 2;
  root.add(wall, skirting, floor);

  const width = size * CELL_WIDTH + 0.1;
  const height = size * CELL_HEIGHT;
  root.add(
    wallShelf(-width / 2 - 0.85, PLINTH + height * 0.62, teak),
    wallShelf(width / 2 + 0.85, PLINTH + height * 0.62, teak)
  );
  const createSidePanel = (side: number) =>
    mesh(new THREE.BoxGeometry(0.05, height, DEPTH), teak, (side * width) / 2, PLINTH + height / 2, 0);
  const createShelf = (index: number) =>
    mesh(new THREE.BoxGeometry(width, 0.012, DEPTH), teak, 0, PLINTH + index * CELL_HEIGHT, 0);
  root.add(
    mesh(new THREE.BoxGeometry(width + 0.06, PLINTH, DEPTH + 0.06), teak, 0, PLINTH / 2, 0),
    mesh(new THREE.BoxGeometry(width + 0.12, 0.06, DEPTH + 0.12), teak, 0, PLINTH + height + 0.03, 0),
    mesh(new THREE.BoxGeometry(width, height, 0.03), teak, 0, PLINTH + height / 2, -DEPTH / 2),
    ...map([-1, 1], createSidePanel),
    ...map(range(1, size), createShelf)
  );
}
