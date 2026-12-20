import * as THREE from "three";
import { filter, flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { RUNNING_KAMPUNG, nobodysList } from "@/components/formats/labs/count-math";
import {
  COUNT,
  EAVE,
  HOUSE_WIDTH,
  HOUSE_Z,
  LANE_Z,
  ROOF_TOP,
  houseX,
  type PalangMaterials,
} from "./sculpt-palang-materials";

interface StretchRoofRibbonInput {
  x: number;
  y: number;
}

/** The houses on the list nobody holds in the running example: {x | x ∉ g(x)} = {m}. */
const BAR = nobodysList(RUNNING_KAMPUNG);
/** Where the umbul-umbul of a house stands (beside its porch), in the houses' frame. */
/** The first house on the list nobody holds (where step 6 has its socket). */
export const FIRST_BAR = Math.max(0, BAR.indexOf(true));
export const umbulAt = (index: number) => new THREE.Vector3(houseX(index) - HOUSE_WIDTH / 2 - 0.11, 0, 0.36);

/** A rolled guest list with a red tie, lying along x. */
function scroll(paper: THREE.Material, tie: THREE.Material, length = 0.18, radius = 0.024) {
  const group = new THREE.Group();
  const roll = place(new THREE.CylinderGeometry(radius, radius, length, 12), paper, 0, 0, 0);
  roll.rotation.z = Math.PI / 2;
  const knot = place(new THREE.TorusGeometry(radius + 0.003, 0.006, 6, 14), tie, 0, 0, 0);
  knot.rotation.y = Math.PI / 2;
  return group.add(roll, knot);
}

/** Step 3 · a rolled guest list pinned over every door: g(x) ⊆ A, so g : A → ℘(A). */
export function makeScrolls(materials: PalangMaterials) {
  const { paper, ribbonCoral } = materials;
  const group = new THREE.Group();
  const pinGuestScroll = (index: number) => {
    const otherGroup = scroll(paper, ribbonCoral);
    otherGroup.position.set(houseX(index), 0.43, 0.15);
    group.add(otherGroup);
  };
  forEach(range(COUNT), pinGuestScroll);
  return group;
}

const createArc = (x: number) => {
  const isInvitedNeighbor = (y: number) => y !== x && RUNNING_KAMPUNG[x][y];
  const describeInvitation = (y: number) => ({ x, y });
  return map(filter(range(COUNT), isInvitedNeighbor), describeInvitation);
};

/** Step 4 · ribbons arching from each house's roof to the roofs of the houses on its list (g(b) = {b, m}, g(m) = {j}, g(j) = {b, m, j}). */
export function makeRibbons(materials: PalangMaterials) {
  const { ribbons } = materials;
  const group = new THREE.Group();
  const arcs = flatMap(range(COUNT), createArc);
  const stretchRoofRibbon = ({ x, y }: StretchRoofRibbonInput) => {
    const first = houseX(x);
    const second = houseX(y);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(first, ROOF_TOP + 0.02, -0.05),
      new THREE.Vector3(
        (first + second) / 2,
        ROOF_TOP + 0.32 + Math.abs(second - first) * 0.16,
        -0.05 + (second > first ? 0.12 : -0.12)
      ),
      new THREE.Vector3(second, ROOF_TOP + 0.02, -0.05)
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.016, 6, false), ribbons[x % ribbons.length]));
  };
  forEach(arcs, stretchRoofRibbon);
  return group;
}

const isSelfInviting = (index: number) => RUNNING_KAMPUNG[index][index];

/** Step 5 · a lit red lantern under the eave of each house on its own list, x ∈ g(x): houses b and j. */
export function makeLanterns(materials: PalangMaterials) {
  const { iron, lanternOn, gold } = materials;
  const group = new THREE.Group();
  const hangEaveLantern = (houseIndex: number) => {
    group.add(
      place(
        new THREE.CylinderGeometry(0.004, 0.004, 0.08, 4),
        iron,
        houseX(houseIndex) + 0.27,
        EAVE.y - 0.06,
        EAVE.z - 0.06
      )
    );
    group.add(
      place(new THREE.SphereGeometry(0.05, 14, 10), lanternOn, houseX(houseIndex) + 0.27, EAVE.y - 0.13, EAVE.z - 0.06)
    );
    group.add(
      place(
        new THREE.CylinderGeometry(0.02, 0.02, 0.02, 10),
        gold,
        houseX(houseIndex) + 0.27,
        EAVE.y - 0.08,
        EAVE.z - 0.06
      )
    );
  };
  forEach(filter(range(COUNT), isSelfInviting), hangEaveLantern);
  return group;
}

/** Bang Jali the jawara: black pangsi with a red sash and a peci, holding up the gold scroll. Origin at his feet. */
function makeJali(materials: PalangMaterials) {
  const { pangsi, ribbonCoral, skin, scrollGold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CapsuleGeometry(0.085, 0.28, 4, 10), pangsi, 0, 0.26, 0));
  group.add(place(new THREE.TorusGeometry(0.088, 0.018, 6, 16), ribbonCoral, 0, 0.26, 0).rotateX(Math.PI / 2));
  group.add(place(new THREE.SphereGeometry(0.075, 14, 10), skin, 0, 0.54, 0));
  group.add(place(new THREE.CylinderGeometry(0.06, 0.068, 0.06, 14), pangsi, 0, 0.6, 0));
  const held = scroll(scrollGold, ribbonCoral, 0.22, 0.03);
  held.position.set(0.13, 0.5, 0.05);
  held.rotation.z = 0.9;
  return group.add(held);
}

const isOnNobodysList = (index: number) => BAR[index];

/**
 * Step 6 · the list nobody holds, A̅ = {x | x ∉ g(x)} = {m}: an umbul-umbul raised beside each house on it
 * (house m, exactly the house without a lantern), and Bang Jali on the lane with its gold scroll.
 */
export function makeNobodysList(materials: PalangMaterials) {
  const { rattan, umbul, umbulStripe } = materials;
  const group = new THREE.Group();
  const raiseHouseUmbul = (houseIndex: number) => {
    const at = umbulAt(houseIndex);
    group.add(place(new THREE.CylinderGeometry(0.013, 0.017, 1.1, 8), rattan, at.x, 0.55, at.z));
    group.add(place(new THREE.PlaneGeometry(0.11, 0.56), umbul, at.x + 0.065, 0.76, at.z));
    group.add(place(new THREE.PlaneGeometry(0.11, 0.07), umbulStripe, at.x + 0.065, 0.97, at.z + 0.002));
    group.add(place(new THREE.ConeGeometry(0.028, 0.09, 8), umbul, at.x, 1.14, at.z));
  };
  forEach(filter(range(COUNT), isOnNobodysList), raiseHouseUmbul);
  const jali = makeJali(materials);
  jali.position.set(houseX(COUNT - 1) + 0.55, 0, LANE_Z - HOUSE_Z);
  jali.rotation.y = -0.5;
  return group.add(jali);
}
