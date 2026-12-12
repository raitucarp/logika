import * as THREE from "three";
import { map } from "lodash-es";
import type { HarborMats } from "./sculpt-harbor-mats";
import { place } from "./sculpt-mirror-shelf";

/** Height of an islet's jetty deck above its base: lanes leave and arrive here. */
export const JETTY_Y = 0.09;

/** A small water tile the pieces of one step float on. */
export function makeWaterTile(mats: HarborMats, w: number, d: number) {
  const g = new THREE.Group();
  g.add(place(new THREE.BoxGeometry(w, 0.05, d), mats.darkTeak, 0, 0.025, 0));
  const water = place(new THREE.BoxGeometry(w - 0.06, 0.02, d - 0.06), mats.sea, 0, 0.06, 0);
  water.castShadow = false;
  g.add(water);
  return g;
}

/** A spice islet: sandy shore, green hill, a clove tree and a numbered gold buoy (one vertex). */
export function makeIslet(mats: HarborMats, size = 1) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.17, 0.21, 0.07, 18), mats.sand, 0, 0.07, 0));
  const hill = place(new THREE.SphereGeometry(0.14, 16, 12), mats.hill, 0, 0.1, 0);
  hill.scale.set(1, 0.6, 1);
  g.add(hill);
  g.add(place(new THREE.CylinderGeometry(0.01, 0.014, 0.14, 6), mats.teak, 0.05, 0.22, -0.02));
  g.add(place(new THREE.SphereGeometry(0.05, 10, 8), mats.leaf, 0.05, 0.3, -0.02));
  g.add(place(new THREE.SphereGeometry(0.025, 10, 8), mats.gold, -0.12, 0.1, 0.1));
  g.scale.setScalar(size);
  return g;
}

/** A perahu: teak hull, rattan outrigger and a cream sail. */
export function makePerahu(mats: HarborMats) {
  const g = new THREE.Group();
  const hull = place(new THREE.CapsuleGeometry(0.025, 0.12, 4, 10), mats.teak, 0, 0.03, 0);
  hull.rotation.z = Math.PI / 2;
  g.add(hull, place(new THREE.BoxGeometry(0.14, 0.008, 0.008), mats.rattan, 0, 0.03, 0.06));
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0), new THREE.Vector2(0, 0.13)])),
    mats.sail
  );
  sail.position.set(-0.03, 0.05, 0);
  sail.castShadow = true;
  g.add(sail);
  return g;
}

/** Step 1 · the vertex set V: four islets afloat on one tray, no lanes yet. */
export function makeIsletCluster(mats: HarborMats) {
  const g = new THREE.Group();
  g.add(makeWaterTile(mats, 1.2, 0.9));
  const seats = [[-0.32, -0.2], [0.3, -0.22], [0.32, 0.22], [-0.3, 0.2]];
  g.add(
    ...map(seats, ([x, z], i) => {
      const islet = makeIslet(mats, 0.95 + (i % 2) * 0.1);
      islet.position.set(x, 0, z);
      return islet;
    })
  );
  return g;
}

/** Step 4 · an isolated vertex: an islet with a stone lighthouse that no lane touches. */
export function makeLonelyIslet(mats: HarborMats) {
  const g = new THREE.Group();
  g.add(makeWaterTile(mats, 0.75, 0.75));
  const islet = makeIslet(mats, 1.25);
  g.add(islet);
  const tower = place(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 12), mats.stone, -0.1, 0.28, 0.06);
  const cap = place(new THREE.ConeGeometry(0.055, 0.07, 12), mats.clay, -0.1, 0.47, 0.06);
  const light = place(new THREE.SphereGeometry(0.03, 12, 10), mats.lamp, -0.1, 0.415, 0.06);
  const ring = place(new THREE.TorusGeometry(0.3, 0.008, 6, 40), mats.gold, 0, 0.075, 0);
  ring.rotation.x = Math.PI / 2;
  g.add(tower, cap, light, ring);
  return g;
}
