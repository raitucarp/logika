import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { place } from "./sculpt-mirror-shelf";
import { makeHull, makeMast, makeOutriggers, makeTrestle, rod } from "./sculpt-sandeq-hull";
import type { SandeqMaterials } from "./sculpt-sandeq-materials";
import { DECK_Y, HULL_HALF, MAST_TOP, MAST_X, OUTRIGGER_Z } from "@/components/formats/labs/field-beach-layout";

type Index = 0 | 1 | 2 | 3;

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
function palm(materials: SandeqMaterials, lean: number) {
  const { palm: palmMaterial, frond } = materials;
  const group = new THREE.Group();
  const createPoint = (y: number, index: Index) => new THREE.Vector3(lean * index * index * 0.05, y, 0);
  const points = map([0, 0.55, 1.1, 1.55], createPoint);
  const addSegmentIndex = (segmentIndex: number) =>
    group.add(rod(points[segmentIndex], points[segmentIndex + 1], 0.055 - segmentIndex * 0.01, palmMaterial));
  forEach([0, 1, 2], addSegmentIndex);
  const addPalmFrond = (frondIndex: number) => {
    const angle = (frondIndex / 6) * Math.PI * 2;
    group.add(
      rod(
        points[3],
        points[3].clone().add(new THREE.Vector3(Math.cos(angle) * 0.55, -0.28, Math.sin(angle) * 0.55)),
        0.025,
        frond
      )
    );
  };
  forEach([0, 1, 2, 3, 4, 5], addPalmFrond);
  return group;
}

/**
 * The beach of Majene (not a part): a slab of pale sand, the shallow green sea behind with a line of foam, and two
 * palms leaning towards the water.
 */
export function buildBeach(root: THREE.Group, materials: SandeqMaterials, floorY: number) {
  const { sand, sea, foam } = materials;
  root.add(place(new THREE.BoxGeometry(6.6, 0.16, 4.2), sand, 0, floorY - 0.08, 0.3));
  root.add(place(new THREE.BoxGeometry(6.6, 0.1, 2.2), sea, 0, floorY - 0.11, -2.9));
  root.add(place(new THREE.BoxGeometry(6.6, 0.02, 0.12), foam, 0, floorY + 0.0, -1.8));
  const plantLeaningPalm = ([x, z, lean]: number[]) => {
    const group = palm(materials, lean);
    group.position.set(x, floorY, z);
    root.add(group);
  };
  forEach(
    [
      [-2.9, -1.3, 1],
      [2.8, -1.4, -1],
    ],
    plantLeaningPalm
  );
}

/** Step 1 · three sawhorse trestles across the beam, the middle one lower, where the keel will rest. */
export const makeTrestles = ({ darkTeak }: SandeqMaterials) => {
  const createGroup = (x: number) => {
    const group = makeTrestle(darkTeak, KEEL_Y + (Math.abs(x) > 1 ? 0.17 : 0.01), 0.7);
    group.position.x = x;
    return group;
  };
  return scaled(...map([-1.9, 0, 1.9], createGroup));
};

/** Step 2 · the hull, white with its red and yellow band, keel on the trestles. */
export function makeSandeqHull(materials: SandeqMaterials) {
  const hull = makeHull(materials, { half: HULL_HALF, beam: BEAM });
  hull.position.y = KEEL_Y;
  return scaled(hull);
}

/** Step 3 · the two outriggers of bamboo with their curved booms. */
export const makeSandeqOutriggers = (materials: SandeqMaterials) =>
  scaled(makeOutriggers(materials, HULL_HALF, OUTRIGGER_Z, DECK_Y, 0.16));

/** Step 4 · the mast with its stays, and the sail furled along the boom until the boat passes. */
export const makeSandeqMast = (materials: SandeqMaterials) =>
  scaled(makeMast(materials, MAST_X, DECK_Y - 0.05, MAST_TOP));
