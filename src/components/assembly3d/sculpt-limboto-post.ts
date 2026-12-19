import * as THREE from "three";
import { filter, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-mats";
import { fracText, frac } from "@/components/formats/labs/cut-frac";
import { D, HI, LO, lift, type LimbotoMats } from "./sculpt-limboto-mats";

const FACE_W = 0.16;
/** Every notch k/D of the post, bottom to top. */
const KS = range(LO * D, HI * D + 1);
/** The halves carry longer notches and a plate. */
const isHalf = (k: number) => k % 2 === 0;
const notchX = (k: number) => (isHalf(k) ? -0.01 : -0.035);

/**
 * Step 1 · Nenek Hadija's gauge post: a square teak pole driven into the lake bed, a cream face board with a notch
 * every 1/4 (longer at the halves), a red band at tanda nol, and plates for the halves on its left. The marks are
 * the fractions ℚ. Origin on the lake bed under the post.
 */
export function makeGaugePost(mats: LimbotoMats) {
  const { darkTeak, face, ribbonRed, ink } = mats;
  const group = new THREE.Group();
  const top = lift(HI) + 0.12;
  group.add(place(new THREE.BoxGeometry(0.12, top, 0.12), darkTeak, 0, top / 2, -0.04));
  group.add(place(new THREE.BoxGeometry(FACE_W, lift(HI) - lift(LO) + 0.12, 0.02), face, 0, (lift(HI) + lift(LO)) / 2, 0.03));
  group.add(place(new THREE.BoxGeometry(FACE_W + 0.02, 0.03, 0.03), ribbonRed, 0, lift(0), 0.03));
  const notches = map(KS, (k) => {
    const notchWidth = isHalf(k) ? 0.12 : 0.07;
    return place(new THREE.BoxGeometry(notchWidth, 0.014, 0.01), ink, notchX(k), lift(k / D), 0.045);
  });
  const plates = map(filter(KS, isHalf), (k) => {
    const plate = card(fracText(frac(k, D)), "#fbf3e2", "#2b2118", 0.24, 0.14);
    plate.position.set(-0.22, lift(k / D), 0.05);
    return plate;
  });
  group.add(...notches, ...plates);
  return group;
}

/**
 * Step 2 · the great flood: a sheet of flood water round the post up to √2, a glowing collar where it cuts the post,
 * teal caps on every notch it covers (k/4 with (k/4)² < 2 or k < 0), and a plate "√2" at the collar. Origin as the post's.
 */
export function makeFlood(mats: LimbotoMats) {
  const { flood, wet: wetMat } = mats;
  const group = new THREE.Group();
  const height = lift(Math.SQRT2) - lift(0);
  group.add(place(new THREE.CylinderGeometry(0.42, 0.42, height, 40, 1, true), flood, 0, lift(0) + height / 2, 0));
  const collar = place(new THREE.TorusGeometry(0.15, 0.014, 8, 32), wetMat, 0, lift(Math.SQRT2), 0);
  collar.rotation.x = Math.PI / 2;
  const wet = filter(KS, (k) => k < 0 || k * k < 2 * D * D);
  const caps = map(wet, (k) => {
    const capWidth = isHalf(k) ? 0.125 : 0.075;
    return place(new THREE.BoxGeometry(capWidth, 0.018, 0.012), wetMat, notchX(k), lift(k / D), 0.052);
  });
  const plate = card("√2", "#1f7f78", "#ffffff", 0.22, 0.14);
  plate.position.set(0.26, lift(Math.SQRT2) + 0.02, 0.05);
  group.add(collar, ...caps, plate);
  return group;
}

/** A ribbon tied round the post at the value v, with a plate on the right. */
export function ribbon(mats: LimbotoMats, v: number, text: string, mat: THREE.Material, dx = 0.3) {
  const group = new THREE.Group();
  const band = place(new THREE.TorusGeometry(0.095, 0.016, 6, 24), mat, 0, lift(v), -0.01);
  band.rotation.x = Math.PI / 2;
  const tail = place(new THREE.BoxGeometry(dx - 0.1, 0.012, 0.012), mat, 0.1 + (dx - 0.1) / 2, lift(v), 0.04);
  const plate = card(text, "#fbf3e2", "#5a3a10", 0.24, 0.14);
  plate.position.set(dx + 0.12, lift(v), 0.05);
  group.add(band, tail, plate);
  return group;
}

/**
 * Step 3 · Om Ilyas's flood ribbons: the small flood (all marks below 3/4) and the middle one (below 4/3), tied
 * round the post under the great flood's collar. Their union with the great flood is the great flood: λ = ⋃S = √2.
 */
export function makeRibbons(mats: LimbotoMats) {
  const { ribbonAmber } = mats;
  const group = new THREE.Group();
  group.add(ribbon(mats, 3 / 4, fracText(frac(3, 4)), ribbonAmber), ribbon(mats, 4 / 3, fracText(frac(4, 3)), ribbonAmber, 0.5));
  return group;
}
