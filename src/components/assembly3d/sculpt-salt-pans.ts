import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { DIKE_H, PAN, PITCH, SIDE, panAt, signStake, type SaltMats } from "./sculpt-salt-mats";
import { makeWindmill } from "./sculpt-salt-tools";

/** Width of the field shown, dike to dike. */
export const FIELD_W = SIDE * PITCH;
const RIDGE = 0.05;
/** How far the dikes run on past the last pan: the field does not end there. */
const RUN_ON = 0.35;

/**
 * Step 1 · the pans of Kalianget: a square of brine pans between earthen dikes. Row 0 lies along the front dike,
 * column 0 along the left one; the dikes run on to the right and to the back (the field has no last row or
 * column), and a wooden wind pump stands at the back-left corner, by the sea.
 */
export function makeSaltField(mats: SaltMats) {
  const { earth, brine } = mats;
  const group = new THREE.Group();
  const span = FIELD_W + RUN_ON;
  const sx = RUN_ON / 2;
  const sz = -RUN_ON / 2;
  group.add(place(new THREE.BoxGeometry(span, DIKE_H * 0.3, span), earth, sx, DIKE_H * 0.15, sz));
  forEach(range(SIDE + 1), (i) => {
    const at = (i - SIDE / 2) * PITCH;
    group.add(place(new THREE.BoxGeometry(span, DIKE_H, RIDGE), earth, sx, DIKE_H / 2, at));
    group.add(place(new THREE.BoxGeometry(RIDGE, DIKE_H, span), earth, at, DIKE_H / 2, sz));
  });
  const brineGeo = new THREE.BoxGeometry(PAN, 0.012, PAN);
  group.add(
    ...flatMap(range(SIDE), (n) =>
      map(range(SIDE), (m) => {
        const at = panAt(n, m);
        return place(brineGeo, brine, at.x, DIKE_H * 0.32, at.z);
      })
    )
  );
  const pump = makeWindmill(mats);
  pump.position.set(-FIELD_W / 2 - 0.3, 0, -FIELD_W / 2 - 0.15);
  group.add(pump);
  return group;
}

/**
 * Step 2 · the address boards: one per row along the left dike (n = 0 … 4, row 0 in front) and one per column
 * along the front dike (m = 0 … 4). Pan ⟨n, m⟩ is where row n meets column m.
 */
export function makeRowColumnStakes(mats: SaltMats) {
  const group = new THREE.Group();
  forEach(range(SIDE), (i) => {
    /** Row stakes stand in three files and every other column stake is taller, so tags never cover each other. */
    const isOdd = i % 2 === 1;
    const file = i % 3;
    const row = signStake(mats, String(i), 0.16, "#dff0f2", "#1f5c6e");
    row.position.copy(panAt(i, 0)).setX(-FIELD_W / 2 - 0.14 - file * 0.46).setY(0);
    const column = signStake(mats, String(i), isOdd ? 0.62 : 0.12, "#f6e3c4", "#8a3b2b");
    column.position.copy(panAt(0, i)).setZ(FIELD_W / 2 + 0.12).setY(0);
    group.add(row, column);
  });
  return group;
}
