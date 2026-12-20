import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { DIKE_HEIGHT, PAN, PITCH, SIDE, panAt, signStake, type SaltMaterials } from "./sculpt-salt-materials";
import { makeWindmill } from "./sculpt-salt-tools";

/** Width of the field shown, dike to dike. */
export const FIELD_WIDTH = SIDE * PITCH;
const RIDGE = 0.05;
/** How far the dikes run on past the last pan: the field does not end there. */
const RUN_ON = 0.35;

/**
 * Step 1 · the pans of Kalianget: a square of brine pans between earthen dikes. Row 0 lies along the front dike,
 * column 0 along the left one; the dikes run on to the right and to the back (the field has no last row or
 * column), and a wooden wind pump stands at the back-left corner, by the sea.
 */
export function makeSaltField(materials: SaltMaterials) {
  const { earth, brine } = materials;
  const group = new THREE.Group();
  const span = FIELD_WIDTH + RUN_ON;
  const screenX = RUN_ON / 2;
  const size = -RUN_ON / 2;
  group.add(place(new THREE.BoxGeometry(span, DIKE_HEIGHT * 0.3, span), earth, screenX, DIKE_HEIGHT * 0.15, size));
  const placeDikePair = (index: number) => {
    const at = (index - SIDE / 2) * PITCH;
    group.add(place(new THREE.BoxGeometry(span, DIKE_HEIGHT, RIDGE), earth, screenX, DIKE_HEIGHT / 2, at));
    group.add(place(new THREE.BoxGeometry(RIDGE, DIKE_HEIGHT, span), earth, at, DIKE_HEIGHT / 2, size));
  };
  forEach(range(SIDE + 1), placeDikePair);
  const brineGeometry = new THREE.BoxGeometry(PAN, 0.012, PAN);
  const createBrinePanRow = (index: number) => {
    const placeOtherIndex = (otherIndex: number) => {
      const at = panAt(index, otherIndex);
      return place(brineGeometry, brine, at.x, DIKE_HEIGHT * 0.32, at.z);
    };
    return map(range(SIDE), placeOtherIndex);
  };
  group.add(...flatMap(range(SIDE), createBrinePanRow));
  const pump = makeWindmill(materials);
  pump.position.set(-FIELD_WIDTH / 2 - 0.3, 0, -FIELD_WIDTH / 2 - 0.15);
  group.add(pump);
  return group;
}

/**
 * Step 2 · the address boards: one per row along the left dike (n = 0 … 4, row 0 in front) and one per column
 * along the front dike (m = 0 … 4). Pan ⟨n, m⟩ is where row n meets column m.
 */
export function makeRowColumnStakes(materials: SaltMaterials) {
  const group = new THREE.Group();
  const placeAddressStakes = (index: number) => {
    /** Row stakes stand in three files and every other column stake is taller, so tags never cover each other. */
    const isOdd = index % 2 === 1;
    const file = index % 3;
    const row = signStake(materials, String(index), 0.16, "#dff0f2", "#1f5c6e");
    row.position
      .copy(panAt(index, 0))
      .setX(-FIELD_WIDTH / 2 - 0.14 - file * 0.46)
      .setY(0);
    const column = signStake(materials, String(index), isOdd ? 0.62 : 0.12, "#f6e3c4", "#8a3b2b");
    column.position
      .copy(panAt(0, index))
      .setZ(FIELD_WIDTH / 2 + 0.12)
      .setY(0);
    group.add(row, column);
  };
  forEach(range(SIDE), placeAddressStakes);
  return group;
}
