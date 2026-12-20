import * as THREE from "three";
import { forEach } from "lodash-es";
import { makeCrate } from "./integer-hall-props";
import { mesh } from "./integer-hall-mesh";
import { RACK_Z } from "./integer-hall-layout";

const plain = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

/** A slerek purse-seine boat of Muncar, seen small: a long bright hull with a raised, painted bow and stern. */
function slerek(color: number, trim: number) {
  const group = new THREE.Group();
  const hull = mesh(new THREE.CapsuleGeometry(0.12, 1.1, 4, 12), plain(color, 0.5), 0, 0.06, 0);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 1, 0.55);
  group.add(hull, mesh(new THREE.BoxGeometry(1.2, 0.03, 0.12), plain(trim, 0.5), 0, 0.15, 0));
  const addRaisedPost = (side: number) => {
    const post = mesh(new THREE.BoxGeometry(0.05, 0.36, 0.1), plain(trim, 0.5), side * 0.66, 0.24, 0);
    post.rotation.z = -side * 0.35;
    group.add(post);
  };
  forEach([-1, 1], addRaisedPost);
  return group;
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

  const floorWidth = halfWidth * 2 + 2.4;
  const floor = mesh(new THREE.BoxGeometry(floorWidth, 0.06, 3.6), plain(0xd9d2c2, 0.85), 0.2, -0.03, 0.05);
  const gutter = mesh(new THREE.BoxGeometry(floorWidth, 0.02, 0.08), plain(0xa89f8c, 0.8), 0.2, 0.005, 1.55);
  const sea = mesh(
    new THREE.BoxGeometry(floorWidth, 0.04, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x4fa3b5, roughness: 0.25, metalness: 0.1 }),
    0.2,
    -0.12,
    RACK_Z - 1.45
  );
  root.add(floor, gutter, sea);
  const addHallColumns = (side: number) => {
    const x = side * (halfWidth + 0.9) + 0.2;
    const addRoot = (z: number) =>
      root.add(mesh(new THREE.BoxGeometry(0.08, 1.7, 0.08), plain(0x3f7fb0, 0.45), x, 0.85, z));
    forEach([RACK_Z - 0.55, 1.55], addRoot);
  };
  forEach([-1, 1], addHallColumns);
  const redBoat = slerek(0xd94a3a, 0xf2c94c);
  redBoat.position.set(-1.6, -0.1, RACK_Z - 1.4);
  const greenBoat = slerek(0x2f8f5a, 0xf3ead8);
  greenBoat.position.set(1.7, -0.1, RACK_Z - 1.7);
  root.add(redBoat, greenBoat);
}

/** A person: trousers or a sarong, a shirt, a head; `scarf` gives a kerudung, otherwise a fisherman's cap. */
function person(shirt: number, lower: number, hasScarf: boolean, isSeated: boolean) {
  const group = new THREE.Group();
  const skin = plain(0x9a6a45, 0.7);
  const legHeight = isSeated ? 0.12 : 0.34;
  group.add(mesh(new THREE.CapsuleGeometry(0.06, legHeight, 4, 8), plain(lower, 0.8), 0, legHeight / 2 + 0.06, 0));
  const top = legHeight + 0.12;
  group.add(mesh(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), plain(shirt, 0.75), 0, top + 0.12, 0));
  group.add(mesh(new THREE.SphereGeometry(0.066, 14, 10), skin, 0, top + 0.34, 0));
  const head = hasScarf
    ? mesh(
        new THREE.SphereGeometry(0.078, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
        plain(0xe8dcc2, 0.8),
        0,
        top + 0.34,
        -0.01
      )
    : mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.04, 14), plain(0x2f4f6f, 0.7), 0, top + 0.41, 0);
  group.add(head);
  return group;
}

/** Mbah Sumi on a low stool in a brown batik kebaya and a cream kerudung, her ledger on her lap, facing the boxes. */
export function makeSumi(x: number, z: number) {
  const group = new THREE.Group();
  group.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 14), plain(0x6b4226, 0.7), 0, 0.08, 0));
  const body = person(0x8a5a3a, 0x5a3a28, true, true);
  body.position.y = 0.12;
  group.add(body, mesh(new THREE.BoxGeometry(0.14, 0.02, 0.1), plain(0x2f5d4a, 0.8), 0, 0.42, 0.08));
  group.position.set(x, 0, z);
  group.rotation.y = -Math.PI / 2.6;
  return group;
}

/** Wahyu, the porter learning the ledger, in a blue shirt and white rubber boots, a crate of fish on his shoulder. */
export function makeWahyu(at: THREE.Vector3) {
  const group = person(0x3f7fb0, 0x2a2a2a, false, false);
  const crate = makeCrate("in");
  crate.position.set(0.12, 0.74, 0);
  crate.rotation.z = -0.25;
  crate.scale.setScalar(0.8);
  group.add(crate, mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 10), plain(0xeeeae0, 0.5), 0, 0.07, 0));
  group.position.copy(at);
  group.rotation.y = 0.5;
  return group;
}
