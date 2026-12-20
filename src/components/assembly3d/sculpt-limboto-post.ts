import * as THREE from "three";
import { filter, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-materials";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import { DENOMINATOR, high, low, lift, type LimbotoMaterials } from "./sculpt-limboto-materials";

const FACE_WIDTH = 0.16;
/** Every notch k/D of the post, bottom to top. */
const indices = range(low * DENOMINATOR, high * DENOMINATOR + 1);
/** The halves carry longer notches and a plate. */
const isHalf = (quarterIndex: number) => quarterIndex % 2 === 0;
const notchX = (quarterIndex: number) => (isHalf(quarterIndex) ? -0.01 : -0.035);

const createPlate = (quarterIndex: number) => {
  const plate = card(fractionText(fraction(quarterIndex, DENOMINATOR)), "#fbf3e2", "#2b2118", 0.24, 0.14);
  plate.position.set(-0.22, lift(quarterIndex / DENOMINATOR), 0.05);
  return plate;
};

/**
 * Step 1 · Nenek Hadija's gauge post: a square teak pole driven into the lake bed, a cream face board with a notch
 * every 1/4 (longer at the halves), a red band at tanda nol, and plates for the halves on its left. The marks are
 * the fractions ℚ. Origin on the lake bed under the post.
 */
export function makeGaugePost(materials: LimbotoMaterials) {
  const { darkTeak, face, ribbonRed, ink } = materials;
  const group = new THREE.Group();
  const top = lift(high) + 0.12;
  group.add(place(new THREE.BoxGeometry(0.12, top, 0.12), darkTeak, 0, top / 2, -0.04));
  group.add(
    place(
      new THREE.BoxGeometry(FACE_WIDTH, lift(high) - lift(low) + 0.12, 0.02),
      face,
      0,
      (lift(high) + lift(low)) / 2,
      0.03
    )
  );
  group.add(place(new THREE.BoxGeometry(FACE_WIDTH + 0.02, 0.03, 0.03), ribbonRed, 0, lift(0), 0.03));
  const createNotch = (quarterIndex: number) => {
    const notchWidth = isHalf(quarterIndex) ? 0.12 : 0.07;
    return place(
      new THREE.BoxGeometry(notchWidth, 0.014, 0.01),
      ink,
      notchX(quarterIndex),
      lift(quarterIndex / DENOMINATOR),
      0.045
    );
  };
  const notches = map(indices, createNotch);
  const plates = map(filter(indices, isHalf), createPlate);
  group.add(...notches, ...plates);
  return group;
}

const isNotchUnderwater = (quarterIndex: number) =>
  quarterIndex < 0 || quarterIndex * quarterIndex < 2 * DENOMINATOR * DENOMINATOR;

/**
 * Step 2 · the great flood: a sheet of flood water round the post up to √2, a glowing collar where it cuts the post,
 * teal caps on every notch it covers (k/4 with (k/4)² < 2 or k < 0), and a plate "√2" at the collar. Origin as the post's.
 */
export function makeFlood(materials: LimbotoMaterials) {
  const { flood, wet: wetMaterial } = materials;
  const group = new THREE.Group();
  const height = lift(Math.SQRT2) - lift(0);
  group.add(place(new THREE.CylinderGeometry(0.42, 0.42, height, 40, 1, true), flood, 0, lift(0) + height / 2, 0));
  const collar = place(new THREE.TorusGeometry(0.15, 0.014, 8, 32), wetMaterial, 0, lift(Math.SQRT2), 0);
  collar.rotation.x = Math.PI / 2;
  const wet = filter(indices, isNotchUnderwater);
  const createCap = (quarterIndex: number) => {
    const capWidth = isHalf(quarterIndex) ? 0.125 : 0.075;
    return place(
      new THREE.BoxGeometry(capWidth, 0.018, 0.012),
      wetMaterial,
      notchX(quarterIndex),
      lift(quarterIndex / DENOMINATOR),
      0.052
    );
  };
  const caps = map(wet, createCap);
  const plate = card("√2", "#1f7f78", "#ffffff", 0.22, 0.14);
  plate.position.set(0.26, lift(Math.SQRT2) + 0.02, 0.05);
  group.add(collar, ...caps, plate);
  return group;
}

/** A ribbon tied round the post at the value v, with a plate on the right. */
export function ribbon(
  materials: LimbotoMaterials,
  postValue: number,
  text: string,
  material: THREE.Material,
  deltaX = 0.3
) {
  const group = new THREE.Group();
  const band = place(new THREE.TorusGeometry(0.095, 0.016, 6, 24), material, 0, lift(postValue), -0.01);
  band.rotation.x = Math.PI / 2;
  const tail = place(
    new THREE.BoxGeometry(deltaX - 0.1, 0.012, 0.012),
    material,
    0.1 + (deltaX - 0.1) / 2,
    lift(postValue),
    0.04
  );
  const plate = card(text, "#fbf3e2", "#5a3a10", 0.24, 0.14);
  plate.position.set(deltaX + 0.12, lift(postValue), 0.05);
  group.add(band, tail, plate);
  return group;
}

/**
 * Step 3 · Om Ilyas's flood ribbons: the small flood (all marks below 3/4) and the middle one (below 4/3), tied
 * round the post under the great flood's collar. Their union with the great flood is the great flood: λ = ⋃S = √2.
 */
export function makeRibbons(materials: LimbotoMaterials) {
  const { ribbonAmber } = materials;
  const group = new THREE.Group();
  group.add(
    ribbon(materials, 3 / 4, fractionText(fraction(3, 4)), ribbonAmber),
    ribbon(materials, 4 / 3, fractionText(fraction(4, 3)), ribbonAmber, 0.5)
  );
  return group;
}
