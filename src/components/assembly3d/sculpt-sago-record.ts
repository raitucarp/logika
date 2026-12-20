import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { cord, type SagoMaterials } from "./sculpt-sago-materials";
import { CHAIN } from "./sculpt-sago-chain";

const ROD_X = [-0.36, 0, 0.36];
const BASE_Y = 0.32;
const STEP = 0.2;
const TOP = BASE_Y + 3 * STEP + 0.2;

/** Height of knot i on a rod holding n knots, the rods centred on one another. */
const knotY = (knotCount: number, index: number) =>
  BASE_Y + ((4 - knotCount) * STEP) / 2 + (knotCount - 1 - index) * STEP;

/**
 * Step 4 · Mama Ruth's knotted-cord record, R_f | R_g: three bamboo rods hold knots for the trunks, the troughs
 * and the pots; teal cords tie trunks to troughs (R_f), coral cords troughs to pots (R_g), and a gold cord
 * runs in front from every trunk straight to its pot. The gold cords are the graph of g ∘ f.
 */
export function makeRopeRecord(materials: SagoMaterials) {
  const { darkTeak, bamboo, pith, frond, clay, ribbonTeal, ribbonCoral, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.0, 0.05, 0.3), darkTeak, 0, 0.025, 0));
  const placeBambooRod = (x: number) =>
    group.add(place(new THREE.CylinderGeometry(0.022, 0.026, TOP, 10), bamboo, x, TOP / 2, 0));
  forEach(ROD_X, placeBambooRod);
  const bar = place(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 8), bamboo, 0, TOP, 0);
  bar.rotation.z = Math.PI / 2;
  group.add(bar);

  const sizes = [CHAIN.troughZ.length, CHAIN.potZ.length, CHAIN.mouldZ.length];
  const knot = (column: number, index: number) => new THREE.Vector3(ROD_X[column], knotY(sizes[column], index), 0.03);
  const knotMaterials = [pith, frond, clay];
  const tieRodKnots = (siz: number, column: number) => {
    const addIndex = (index: number) =>
      group.add(
        place(new THREE.SphereGeometry(0.035, 12, 8), knotMaterials[column], ROD_X[column], knotY(siz, index), 0.03)
      );
    return forEach(range(siz), addIndex);
  };
  forEach(sizes, tieRodKnots);
  const tieTrunkToTrough = (troughIndex: number, index: number) =>
    cord(ribbonTeal, knot(0, index), knot(1, troughIndex), 0, 0.008);
  const tieTroughToPot = (potIndex: number, index: number) =>
    cord(ribbonCoral, knot(1, index), knot(2, potIndex), 0, 0.008);
  const tieTrunkToPot = (troughIndex: number, index: number) => {
    const from = knot(0, index).setZ(0.09);
    const to = knot(2, CHAIN.potLinks[troughIndex]).setZ(0.09);
    return cord(ribbonGold, from, to, 0.1, 0.01);
  };
  group.add(
    ...map(CHAIN.troughLinks, tieTrunkToTrough),
    ...map(CHAIN.potLinks, tieTroughToPot),
    ...map(CHAIN.troughLinks, tieTrunkToPot)
  );
  return group;
}
