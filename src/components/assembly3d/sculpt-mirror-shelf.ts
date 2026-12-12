import * as THREE from "three";
import { times } from "lodash-es";
import type { MirrorMats } from "./sculpt-mirror-mats";

/** Small mesh factory: positioned, shadow-casting. */
export function place(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Part 1: a teak shelf of lontar scrolls and boxes nested inside boxes (sets whose members are sets). */
export function makeNestedShelf(mats: MirrorMats) {
  const g = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.08, 1.05, 0.4);
  const boardGeo = new THREE.BoxGeometry(1.2, 0.06, 0.42);
  g.add(
    place(postGeo, mats.darkTeak, -0.56, 0.525, 0),
    place(postGeo, mats.darkTeak, 0.56, 0.525, 0),
    ...[0.03, 0.52, 1.02].map((y) => place(boardGeo, mats.teak, 0, y, 0))
  );

  const outer = place(new THREE.BoxGeometry(0.4, 0.4, 0.34), mats.glass, -0.24, 0.26, 0);
  const middle = place(new THREE.BoxGeometry(0.25, 0.25, 0.21), mats.glass, -0.24, 0.26, 0);
  const inner = place(new THREE.BoxGeometry(0.1, 0.1, 0.1), mats.gold, -0.24, 0.26, 0);
  const lone = place(new THREE.SphereGeometry(0.09, 20, 16), mats.coral, 0.3, 0.15, 0.02);
  g.add(outer, middle, inner, lone);

  const scrollGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.46, 16);
  g.add(
    ...times(3, (i) => {
      const s = place(scrollGeo, i === 1 ? mats.rattan : mats.teak, -0.2 + i * 0.2, 0.61 + (i % 2) * 0.06, 0.02);
      s.rotation.x = Math.PI / 2;
      return s;
    })
  );
  return g;
}

/** Part 2: an oval mirror whose frame repeats inside itself (a set that seems to contain itself). */
export function makeSelfMirror(mats: MirrorMats) {
  const g = new THREE.Group();
  g.add(
    place(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 32), mats.clay, 0, 0.07, 0),
    place(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), mats.gold, 0, 0.35, 0)
  );

  const face = new THREE.Group();
  face.position.set(0, 0.98, 0);
  face.scale.set(1, 1.28, 1);
  const glass = place(new THREE.CircleGeometry(0.44, 48), mats.silver, 0, 0, 0.012);
  const backing = place(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 48), mats.darkTeak, 0, 0, -0.01);
  backing.rotation.x = Math.PI / 2;
  const frameGeo = new THREE.TorusGeometry(0.46, 0.035, 14, 56);
  face.add(
    glass,
    backing,
    ...times(4, (i) => {
      const ring = place(frameGeo, mats.gold, 0, 0, 0.02 + i * 0.012);
      ring.scale.setScalar(Math.pow(0.68, i));
      return ring;
    })
  );
  g.add(face);
  return g;
}
