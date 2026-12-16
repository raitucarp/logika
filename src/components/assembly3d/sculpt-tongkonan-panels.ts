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
  const g = new THREE.Group();
  const w = N * U;
  const lift = which === "a" ? 0.025 : 0.075;
  g.add(place(new THREE.BoxGeometry(w, 0.05, w), which === "a" ? mats.carvedA : mats.carvedB, 0, FLOOR_TOP + lift, 0));
  const tag = plate(N);
  tag.position.set(which === "a" ? -w / 2 + (Q * U) / 2 : w / 2 - (Q * U) / 2, FLOOR_TOP + lift + 0.08, w / 2 + 0.01);
  g.add(tag);
  return g;
}

/**
 * Step 4 · the overlap: an orange frame and a clear orange sheet over the square where the panels overlap, side
 * p = 2n − m = 3, area p² = 9. Origin at the floor's centre (which is also the overlap's centre).
 */
export function makeOverlap(mats: TongkonanMats) {
  const w = P * U;
  const g = squareFrame(w, mats.orange, FLOOR_TOP + 0.12);
  g.add(place(new THREE.BoxGeometry(w, 0.01, w), mats.overlap, 0, FLOOR_TOP + 0.11, 0));
  const tag = plate(P);
  tag.position.set(0, FLOOR_TOP + 0.2, w / 2 + 0.02);
  g.add(tag);
  return g;
}

/**
 * Step 5 · the two corners no panel covers, back-left and front-right, each of side q = m − n = 2: teal frames on
 * clear teal sheets, 2q² = 8 boards in all. Origin at the floor's centre.
 */
export function makeCorners(mats: TongkonanMats) {
  const g = new THREE.Group();
  const w = Q * U;
  forEach(CORNERS, (c) => {
    const frame = squareFrame(w - 0.04, mats.teal, FLOOR_TOP + 0.02, 0.03);
    frame.position.set(c.x, 0, c.z);
    const sheet = place(new THREE.BoxGeometry(w - 0.04, 0.008, w - 0.04), mats.open, c.x, FLOOR_TOP + 0.008, c.z);
    const tag = plate(Q);
    tag.position.set(c.x, FLOOR_TOP + 0.1, c.z + w / 2 - 0.02);
    g.add(frame, sheet, tag);
  });
  return g;
}
