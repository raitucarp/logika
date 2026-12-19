import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { cord, type SagoMats } from "./sculpt-sago-mats";
import { CHAIN } from "./sculpt-sago-chain";

const ROD_X = [-0.36, 0, 0.36];
const BASE_Y = 0.32;
const STEP = 0.2;
const TOP = BASE_Y + 3 * STEP + 0.2;

/** Height of knot i on a rod holding n knots, the rods centred on one another. */
const knotY = (n: number, i: number) => BASE_Y + ((4 - n) * STEP) / 2 + (n - 1 - i) * STEP;

/**
 * Step 4 · Mama Ruth's knotted-cord record, R_f | R_g: three bamboo rods hold knots for the trunks, the troughs
 * and the pots; teal cords tie trunks to troughs (R_f), coral cords troughs to pots (R_g), and a gold cord
 * runs in front from every trunk straight to its pot. The gold cords are the graph of g ∘ f.
 */
export function makeRopeRecord(mats: SagoMats) {
  const { darkTeak, bamboo, pith, frond, clay, ribbonTeal, ribbonCoral, ribbonGold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.0, 0.05, 0.3), darkTeak, 0, 0.025, 0));
  forEach(ROD_X, (x) => group.add(place(new THREE.CylinderGeometry(0.022, 0.026, TOP, 10), bamboo, x, TOP / 2, 0)));
  const bar = place(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 8), bamboo, 0, TOP, 0);
  bar.rotation.z = Math.PI / 2;
  group.add(bar);

  const sizes = [CHAIN.aZ.length, CHAIN.bZ.length, CHAIN.cZ.length];
  const knot = (col: number, i: number) => new THREE.Vector3(ROD_X[col], knotY(sizes[col], i), 0.03);
  const knotMats = [pith, frond, clay];
  forEach(sizes, (n, col) =>
    forEach(range(n), (i) => group.add(place(new THREE.SphereGeometry(0.035, 12, 8), knotMats[col], ROD_X[col], knotY(n, i), 0.03)))
  );
  group.add(
    ...map(CHAIN.f, (j, i) => cord(ribbonTeal, knot(0, i), knot(1, j), 0, 0.008)),
    ...map(CHAIN.g, (k, j) => cord(ribbonCoral, knot(1, j), knot(2, k), 0, 0.008)),
    ...map(CHAIN.f, (j, i) => {
      const from = knot(0, i).setZ(0.09);
      const to = knot(2, CHAIN.g[j]).setZ(0.09);
      return cord(ribbonGold, from, to, 0.1, 0.01);
    })
  );
  return group;
}
