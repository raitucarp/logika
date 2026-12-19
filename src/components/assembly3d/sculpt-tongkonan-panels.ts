import * as THREE from "three";
import { forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-mats";
import { FLOOR_TOP, M, N, SIDE, TAG, U, squareFrame, type TongkonanMats } from "./sculpt-tongkonan-mats";

const P = 2 * N - M;
const Q = M - N;
/** Centres (relative to the floor's centre) of panel A (front-left), panel B (back-right) and the bare corners. */
export const PANEL_A = new THREE.Vector3(-SIDE / 2 + (N * U) / 2, 0, SIDE / 2 - (N * U) / 2);
export const PANEL_B = new THREE.Vector3(SIDE / 2 - (N * U) / 2, 0, -SIDE / 2 + (N * U) / 2);
const CORNERS = [
  new THREE.Vector3(-SIDE / 2 + (Q * U) / 2, 0, -SIDE / 2 + (Q * U) / 2),
  new THREE.Vector3(SIDE / 2 - (Q * U) / 2, 0, SIDE / 2 - (Q * U) / 2),
];

const plate = (v: number) => card(String(v), "#f4e6c4", "#3b2414", TAG.w, TAG.h);

/**
 * Steps 2 and 3 · a carved panel of side n = 5 boards: A (red ground) lies flat in the front-left corner, B (yellow
 * ground) one panel-thickness higher in the back-right corner, so it rests over A where they overlap. Each carries
 * a plate with its side. Origin at the panel's centre on the floor top.
 */
export function makePanel(mats: TongkonanMats, which: "a" | "b") {
  const { carvedA, carvedB } = mats;
  const group = new THREE.Group();
  const width = N * U;
  const lift = which === "a" ? 0.025 : 0.075;
  group.add(place(new THREE.BoxGeometry(width, 0.05, width), which === "a" ? carvedA : carvedB, 0, FLOOR_TOP + lift, 0));
  const tag = plate(N);
  tag.position.set(which === "a" ? -width / 2 + (Q * U) / 2 : width / 2 - (Q * U) / 2, FLOOR_TOP + lift + 0.08, width / 2 + 0.01);
  group.add(tag);
  return group;
}

/**
 * Step 4 · the overlap: an orange frame and a clear orange sheet over the square where the panels overlap, side
 * p = 2n − m = 3, area p² = 9. Origin at the floor's centre (which is also the overlap's centre).
 */
export function makeOverlap(mats: TongkonanMats) {
  const { orange, overlap } = mats;
  const width = P * U;
  const group = squareFrame(width, orange, FLOOR_TOP + 0.12);
  group.add(place(new THREE.BoxGeometry(width, 0.01, width), overlap, 0, FLOOR_TOP + 0.11, 0));
  const tag = plate(P);
  tag.position.set(0, FLOOR_TOP + 0.2, width / 2 + 0.02);
  group.add(tag);
  return group;
}

/**
 * Step 5 · the two corners no panel covers, back-left and front-right, each of side q = m − n = 2: teal frames on
 * clear teal sheets, 2q² = 8 boards in all. Origin at the floor's centre.
 */
export function makeCorners(mats: TongkonanMats) {
  const { teal, open } = mats;
  const group = new THREE.Group();
  const width = Q * U;
  forEach(CORNERS, ({ x, z }) => {
    const frame = squareFrame(width - 0.04, teal, FLOOR_TOP + 0.02, 0.03);
    frame.position.set(x, 0, z);
    const sheet = place(new THREE.BoxGeometry(width - 0.04, 0.008, width - 0.04), open, x, FLOOR_TOP + 0.008, z);
    const tag = plate(Q);
    tag.position.set(x, FLOOR_TOP + 0.1, z + width / 2 - 0.02);
    group.add(frame, sheet, tag);
  });
  return group;
}
