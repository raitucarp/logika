import * as THREE from "three";
import { map } from "lodash-es";
import type { HarborMaterials } from "./sculpt-harbor-materials";
import { place } from "./sculpt-mirror-shelf";

/** Height of an islet's jetty deck above its base: lanes leave and arrive here. */
export const JETTY_Y = 0.09;

/** A small water tile the pieces of one step float on. */
export function makeWaterTile(materials: HarborMaterials, width: number, depth: number) {
  const { darkTeak, sea } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(width, 0.05, depth), darkTeak, 0, 0.025, 0));
  const water = place(new THREE.BoxGeometry(width - 0.06, 0.02, depth - 0.06), sea, 0, 0.06, 0);
  water.castShadow = false;
  group.add(water);
  return group;
}

/** A spice islet: sandy shore, green hill, a clove tree and a numbered gold buoy (one vertex). */
export function makeIslet(materials: HarborMaterials, size = 1) {
  const { sand, hill: hillMaterial, teak, leaf, gold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.17, 0.21, 0.07, 18), sand, 0, 0.07, 0));
  const hill = place(new THREE.SphereGeometry(0.14, 16, 12), hillMaterial, 0, 0.1, 0);
  hill.scale.set(1, 0.6, 1);
  group.add(hill);
  group.add(place(new THREE.CylinderGeometry(0.01, 0.014, 0.14, 6), teak, 0.05, 0.22, -0.02));
  group.add(place(new THREE.SphereGeometry(0.05, 10, 8), leaf, 0.05, 0.3, -0.02));
  group.add(place(new THREE.SphereGeometry(0.025, 10, 8), gold, -0.12, 0.1, 0.1));
  group.scale.setScalar(size);
  return group;
}

/** A perahu: teak hull, rattan outrigger and a cream sail. */
export function makePerahu(materials: HarborMaterials) {
  const { teak, rattan, sail: sailMaterial } = materials;
  const group = new THREE.Group();
  const hull = place(new THREE.CapsuleGeometry(0.025, 0.12, 4, 10), teak, 0, 0.03, 0);
  hull.rotation.z = Math.PI / 2;
  group.add(hull, place(new THREE.BoxGeometry(0.14, 0.008, 0.008), rattan, 0, 0.03, 0.06));
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(
      new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0), new THREE.Vector2(0, 0.13)])
    ),
    sailMaterial
  );
  sail.position.set(-0.03, 0.05, 0);
  sail.castShadow = true;
  group.add(sail);
  return group;
}

/** Step 1 · the vertex set V: four islets afloat on one tray, no lanes yet. */
export function makeIsletCluster(materials: HarborMaterials) {
  const group = new THREE.Group();
  group.add(makeWaterTile(materials, 1.2, 0.9));
  const seats = [
    [-0.32, -0.2],
    [0.3, -0.22],
    [0.32, 0.22],
    [-0.3, 0.2],
  ];
  const createIslet = ([x, z]: number[], index: number) => {
    const islet = makeIslet(materials, 0.95 + (index % 2) * 0.1);
    islet.position.set(x, 0, z);
    return islet;
  };
  group.add(...map(seats, createIslet));
  return group;
}

/** Step 4 · an isolated vertex: an islet with a stone lighthouse that no lane touches. */
export function makeLonelyIslet(materials: HarborMaterials) {
  const { stone, clay, lamp, gold } = materials;
  const group = new THREE.Group();
  group.add(makeWaterTile(materials, 0.75, 0.75));
  const islet = makeIslet(materials, 1.25);
  group.add(islet);
  const tower = place(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 12), stone, -0.1, 0.28, 0.06);
  const cap = place(new THREE.ConeGeometry(0.055, 0.07, 12), clay, -0.1, 0.47, 0.06);
  const light = place(new THREE.SphereGeometry(0.03, 12, 10), lamp, -0.1, 0.415, 0.06);
  const ring = place(new THREE.TorusGeometry(0.3, 0.008, 6, 40), gold, 0, 0.075, 0);
  ring.rotation.x = Math.PI / 2;
  group.add(tower, cap, light, ring);
  return group;
}
