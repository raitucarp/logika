import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { place } from "./sculpt-mirror-shelf";
import { makeHull, makeMast, makeOutriggers, makeTrestle, rod } from "./sculpt-sandeq-hull";
import type { SandeqMats } from "./sculpt-sandeq-mats";
import { DECK_Y, HULL_HALF, MAST_TOP, MAST_X, OUTRIGGER_Z } from "@/components/formats/labs/fld-beach-layout";

/** The diorama shows the boat of the lab at this scale, so that it fits the stage with room for the flags. */
export const BOAT_SCALE = 0.62;
const KEEL_Y = DECK_Y - 0.39;
const BEAM = 0.44;

/** A part built in boat units, scaled into the diorama; its origin stays on the sand under the hull's middle. */
export const scaled = (...children: THREE.Object3D[]) => {
  const inner = addAll(new THREE.Group(), ...children);
  inner.scale.setScalar(BOAT_SCALE);
  return addAll(new THREE.Group(), inner);
};

/** A coconut palm: a leaning trunk of three rods and a crown of six fronds. Origin at its foot. */
function palm(mats: SandeqMats, lean: number) {
  const { palm: palmMat, frond } = mats;
  const group = new THREE.Group();
  const pts = map([0, 0.55, 1.1, 1.55], (y, i) => new THREE.Vector3(lean * i * i * 0.05, y, 0));
  forEach([0, 1, 2], (i) => group.add(rod(pts[i], pts[i + 1], 0.055 - i * 0.01, palmMat)));
  forEach([0, 1, 2, 3, 4, 5], (k) => {
    const angle = (k / 6) * Math.PI * 2;
    group.add(rod(pts[3], pts[3].clone().add(new THREE.Vector3(Math.cos(angle) * 0.55, -0.28, Math.sin(angle) * 0.55)), 0.025, frond));
  });
  return group;
}

/**
 * The beach of Majene (not a part): a slab of pale sand, the shallow green sea behind with a line of foam, and two
 * palms leaning towards the water.
 */
export function buildBeach(root: THREE.Group, mats: SandeqMats, floorY: number) {
  const { sand, sea, foam } = mats;
  root.add(place(new THREE.BoxGeometry(6.6, 0.16, 4.2), sand, 0, floorY - 0.08, 0.3));
  root.add(place(new THREE.BoxGeometry(6.6, 0.1, 2.2), sea, 0, floorY - 0.11, -2.9));
  root.add(place(new THREE.BoxGeometry(6.6, 0.02, 0.12), foam, 0, floorY + 0.0, -1.8));
  forEach([[-2.9, -1.3, 1], [2.8, -1.4, -1]], ([x, z, lean]) => {
    const p = palm(mats, lean);
    p.position.set(x, floorY, z);
    root.add(p);
  });
}

/** Step 1 · three sawhorse trestles across the beam, the middle one lower, where the keel will rest. */
export const makeTrestles = ({ darkTeak }: SandeqMats) =>
  scaled(...map([-1.9, 0, 1.9], (x) => {
    const t = makeTrestle(darkTeak, KEEL_Y + (Math.abs(x) > 1 ? 0.17 : 0.01), 0.7);
    t.position.x = x;
    return t;
  }));

/** Step 2 · the hull, white with its red and yellow band, keel on the trestles. */
export function makeSandeqHull(mats: SandeqMats) {
  const hull = makeHull(mats, { half: HULL_HALF, beam: BEAM });
  hull.position.y = KEEL_Y;
  return scaled(hull);
}

/** Step 3 · the two outriggers of bamboo with their curved booms. */
export const makeSandeqOutriggers = (mats: SandeqMats) => scaled(makeOutriggers(mats, HULL_HALF, OUTRIGGER_Z, DECK_Y, 0.16));

/** Step 4 · the mast with its stays, and the sail furled along the boom until the boat passes. */
export const makeSandeqMast = (mats: SandeqMats) => scaled(makeMast(mats, MAST_X, DECK_Y - 0.05, MAST_TOP));
