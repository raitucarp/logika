import * as THREE from "three";
import { forEach } from "lodash-es";
import { makeCrate, mesh } from "./int-hall-props";
import { RACK_Z } from "./int-hall-layout";

const plain = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

/** A slerek purse-seine boat of Muncar, seen small: a long bright hull with a raised, painted bow and stern. */
function slerek(color: number, trim: number) {
  const g = new THREE.Group();
  const hull = mesh(new THREE.CapsuleGeometry(0.12, 1.1, 4, 12), plain(color, 0.5), 0, 0.06, 0);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 1, 0.55);
  g.add(hull, mesh(new THREE.BoxGeometry(1.2, 0.03, 0.12), plain(trim, 0.5), 0, 0.15, 0));
  forEach([-1, 1], (s) => {
    const post = mesh(new THREE.BoxGeometry(0.05, 0.36, 0.1), plain(trim, 0.5), s * 0.66, 0.24, 0);
    post.rotation.z = -s * 0.35;
    g.add(post);
  });
  return g;
}

/**
 * The auction hall of Muncar by day: warm daylight, a washed-concrete floor, blue steel columns holding the
 * roof edge, and behind the hall the harbour water with two brightly painted slerek boats.
 */
export function addHall(scene: THREE.Scene, root: THREE.Group, halfWidth: number) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x8a7a62, 1.7));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.7);
  sun.position.set(2.5, 5, 4);
  const lamp = new THREE.PointLight(0xffd59a, 4, 7, 1.3);
  lamp.position.set(0, 2.4, 0.6);
  scene.add(sun, lamp);

  const w = halfWidth * 2 + 2.4;
  const floor = mesh(new THREE.BoxGeometry(w, 0.06, 3.6), plain(0xd9d2c2, 0.85), 0.2, -0.03, 0.05);
  const gutter = mesh(new THREE.BoxGeometry(w, 0.02, 0.08), plain(0xa89f8c, 0.8), 0.2, 0.005, 1.55);
  const sea = mesh(new THREE.BoxGeometry(w, 0.04, 1.2), new THREE.MeshStandardMaterial({ color: 0x4fa3b5, roughness: 0.25, metalness: 0.1 }), 0.2, -0.12, RACK_Z - 1.45);
  root.add(floor, gutter, sea);
  forEach([-1, 1], (s) => {
    const x = s * (halfWidth + 0.9) + 0.2;
    forEach([RACK_Z - 0.55, 1.55], (z) => root.add(mesh(new THREE.BoxGeometry(0.08, 1.7, 0.08), plain(0x3f7fb0, 0.45), x, 0.85, z)));
  });
  const boatA = slerek(0xd94a3a, 0xf2c94c);
  boatA.position.set(-1.6, -0.1, RACK_Z - 1.4);
  const boatB = slerek(0x2f8f5a, 0xf3ead8);
  boatB.position.set(1.7, -0.1, RACK_Z - 1.7);
  root.add(boatA, boatB);
}

/** A person: trousers or a sarong, a shirt, a head; `scarf` gives a kerudung, otherwise a fisherman's cap. */
function person(shirt: number, lower: number, hasScarf: boolean, isSeated: boolean) {
  const g = new THREE.Group();
  const skin = plain(0x9a6a45, 0.7);
  const legH = isSeated ? 0.12 : 0.34;
  g.add(mesh(new THREE.CapsuleGeometry(0.06, legH, 4, 8), plain(lower, 0.8), 0, legH / 2 + 0.06, 0));
  const top = legH + 0.12;
  g.add(mesh(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), plain(shirt, 0.75), 0, top + 0.12, 0));
  g.add(mesh(new THREE.SphereGeometry(0.066, 14, 10), skin, 0, top + 0.34, 0));
  const head = hasScarf
    ? mesh(new THREE.SphereGeometry(0.078, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), plain(0xe8dcc2, 0.8), 0, top + 0.34, -0.01)
    : mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.04, 14), plain(0x2f4f6f, 0.7), 0, top + 0.41, 0);
  g.add(head);
  return g;
}

/** Mbah Sumi on a low stool in a brown batik kebaya and a cream kerudung, her ledger on her lap, facing the boxes. */
export function makeSumi(x: number, z: number) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 14), plain(0x6b4226, 0.7), 0, 0.08, 0));
  const body = person(0x8a5a3a, 0x5a3a28, true, true);
  body.position.y = 0.12;
  g.add(body, mesh(new THREE.BoxGeometry(0.14, 0.02, 0.1), plain(0x2f5d4a, 0.8), 0, 0.42, 0.08));
  g.position.set(x, 0, z);
  g.rotation.y = -Math.PI / 2.6;
  return g;
}

/** Wahyu, the porter learning the ledger, in a blue shirt and white rubber boots, a crate of fish on his shoulder. */
export function makeWahyu(at: THREE.Vector3) {
  const g = person(0x3f7fb0, 0x2a2a2a, false, false);
  const crate = makeCrate("in");
  crate.position.set(0.12, 0.74, 0);
  crate.rotation.z = -0.25;
  crate.scale.setScalar(0.8);
  g.add(crate, mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 10), plain(0xeeeae0, 0.5), 0, 0.07, 0));
  g.position.copy(at);
  g.rotation.y = 0.5;
  return g;
}
