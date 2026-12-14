import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { CELL_H, CELL_W, DEPTH, PLINTH, mesh } from "./pai-cabinet-props";

/** A lidded porcelain herb jar standing at (x, y, z). */
function jar(color: number, x: number, y: number, z: number, r = 0.12) {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.05 });
  const glaze = new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.3 });
  g.add(mesh(new THREE.SphereGeometry(r, 20, 14), body, 0, r, 0));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.7, r * 0.45, 18), glaze, 0, r * 2, 0));
  g.add(mesh(new THREE.SphereGeometry(r * 0.3, 12, 8), body, 0, r * 2.3, 0));
  g.position.set(x, y, z);
  return g;
}

/** A plank shelf on the wall with three jars, centred at x. */
function wallShelf(x: number, y: number, wood: THREE.Material) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.04, 0.26), wood, 0, 0, 0));
  forEach([-1, 1], (s) => g.add(mesh(new THREE.BoxGeometry(0.03, 0.14, 0.2), wood, s * 0.36, -0.08, -0.02)));
  forEach([0x2f5d8a, 0xa8432f, 0x3f7a5f], (c, i) => g.add(jar(c, (i - 1) * 0.28, 0.02, 0, 0.09 + (i % 2) * 0.02)));
  g.position.set(x, y, -DEPTH / 2 + 0.05);
  return g;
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

  const wall = mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: 0xefe0c4, roughness: 0.95 }), 0, 3, -DEPTH / 2 - 0.02);
  const teak = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.6 });
  const skirting = mesh(new THREE.BoxGeometry(12, 0.5, 0.03), teak, 0, 0.25, -DEPTH / 2 - 0.005);
  const floor = mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: 0xd9a27c, roughness: 0.8 }), 0, 0, 2.5);
  floor.rotation.x = -Math.PI / 2;
  root.add(wall, skirting, floor);

  const w = size * CELL_W + 0.1;
  const h = size * CELL_H;
  root.add(wallShelf(-w / 2 - 0.85, PLINTH + h * 0.62, teak), wallShelf(w / 2 + 0.85, PLINTH + h * 0.62, teak));
  root.add(
    mesh(new THREE.BoxGeometry(w + 0.06, PLINTH, DEPTH + 0.06), teak, 0, PLINTH / 2, 0),
    mesh(new THREE.BoxGeometry(w + 0.12, 0.06, DEPTH + 0.12), teak, 0, PLINTH + h + 0.03, 0),
    mesh(new THREE.BoxGeometry(w, h, 0.03), teak, 0, PLINTH + h / 2, -DEPTH / 2),
    ...map([-1, 1], (s) => mesh(new THREE.BoxGeometry(0.05, h, DEPTH), teak, (s * w) / 2, PLINTH + h / 2, 0)),
    ...map(range(1, size), (n) => mesh(new THREE.BoxGeometry(w, 0.012, DEPTH), teak, 0, PLINTH + n * CELL_H, 0))
  );
}
