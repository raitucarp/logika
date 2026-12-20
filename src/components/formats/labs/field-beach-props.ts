import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import {
  makeHull,
  makeMast,
  makeOutriggers,
  makeTrestle,
  rod,
  type SandeqHullMaterials,
} from "@/components/assembly3d/sculpt-sandeq-hull";
import { DECK_Y, HULL_HALF, MAST_TOP, MAST_X, OUTRIGGER_Z } from "./field-beach-layout";

type Index = 0 | 1 | 2 | 3;

const standard = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

/** Where the keel rests: on the trestles' bars, a little above the sand. */
const KEEL_Y = DECK_Y - 0.39;
const BEAM = 0.44;

/** A coconut palm leaning towards the sea: a curved trunk of three rods and a crown of drooping fronds. */
function palm(x: number, z: number, lean: number) {
  const trunk = standard(0x8a6a48, 0.9);
  const frond = standard(0x4f8a3a, 0.85);
  const group = new THREE.Group();
  const createPoint = (y: number, index: Index) => new THREE.Vector3(lean * index * index * 0.06, y, 0);
  const points = map([0, 0.7, 1.4, 2.0], createPoint);
  const addSegmentIndex = (segmentIndex: number) =>
    group.add(rod(points[segmentIndex], points[segmentIndex + 1], 0.07 - segmentIndex * 0.012, trunk));
  forEach([0, 1, 2], addSegmentIndex);
  const top = points[3];
  const addPalmFrond = (frondIndex: number) => {
    const angle = (frondIndex / 6) * Math.PI * 2;
    const tip = top.clone().add(new THREE.Vector3(Math.cos(angle) * 0.7, -0.35, Math.sin(angle) * 0.7));
    group.add(rod(top, tip, 0.03, frond));
  };
  forEach([0, 1, 2, 3, 4, 5], addPalmFrond);
  group.position.set(x, 0, z);
  return group;
}

/**
 * The beach of Majene in a warm morning light: pale sand, the shallow green-blue sea of the Mandar coast behind,
 * two palms, and the sandeq of Pua' Ramli up on three trestles: hull, outriggers, and the mast with its sail furled.
 */
export function addBeach(scene: THREE.Scene, root: THREE.Group) {
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x9c8a62, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0d4, 1.5);
  sun.position.set(-3, 6, 4);
  scene.add(sun);

  const sand = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), standard(0xe8d5a8, 0.95));
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, -0.001, 2);
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 30),
    new THREE.MeshStandardMaterial({ color: 0x6fb7b4, roughness: 0.25 })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.03, -21);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.25), standard(0xf6f1e4, 0.9));
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, -0.0, -5.95);
  addAll(root, sand, sea, foam, palm(-5.2, -2.6, 1), palm(5.0, -3.0, -1));
}

const createGroup = (x: number) => {
  const group = makeTrestle(standard(0x5e4a36, 0.8), KEEL_Y + (Math.abs(x) > 1 ? 0.17 : 0.01), 0.7);
  group.position.x = x;
  return group;
};

/** The sandeq on its trestles, keel along x, bow to +x. */
export function makeBoat() {
  const materials: SandeqHullMaterials = {
    bamboo: standard(0xc9a85e, 0.6),
    wood: standard(0x7a5232, 0.6),
    cloth: standard(0xf3ecda, 0.85),
  };
  const boat = new THREE.Group();
  const hull = makeHull(materials, { half: HULL_HALF, beam: BEAM });
  hull.position.y = KEEL_Y;
  addAll(
    boat,
    hull,
    makeOutriggers(materials, HULL_HALF, OUTRIGGER_Z, DECK_Y, 0.16),
    makeMast(materials, MAST_X, DECK_Y - 0.05, MAST_TOP),
    ...map([-1.9, 0, 1.9], createGroup)
  );
  return boat;
}
