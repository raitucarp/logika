import * as THREE from "three";
import { filter, forEach, includes, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { CLOTH_H, CLOTH_W, GRID, VALUES, cellAt, moriSheet, moriStrip, pole, waxDot, type BatikMats } from "./sculpt-batik-mats";

const LOW = 0.22;
const SHEET_Y = LOW + CLOTH_H / 2;
/** Laras's practice cloth L = {⟨j, n⟩, ⟨b, m⟩, ⟨k, n⟩, ⟨k, s⟩}: column k twice, column h bare. */
const PRACTICE: [number, number][] = [[0, 0], [1, 2], [3, 0], [3, 1]];
const PRACTICE_BAD = [2, 3];
/** Columns cut out for the customer from Semarang: C = {b, h}. */
const CUT = [1, 2];

/**
 * Step 4 · the practice rack: Laras's first cloth hangs on a bamboo rack. Column k holds two dots
 * (Lkn and Lks with n ≠ s) and column h none, so red tags hang under both: L is not a graph.
 */
export function makePracticeRack(mats: BatikMats) {
  const { darkTeak, waxBad, wax, ribbonCoral } = mats;
  const group = new THREE.Group();
  const half = CLOTH_W / 2 + 0.14;
  const top = SHEET_Y + CLOTH_H / 2 + 0.06;
  forEach([-half, half], (x) => {
    group.add(pole(mats, new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, top + 0.04, 0), 0.026));
    group.add(place(new THREE.BoxGeometry(0.07, 0.04, 0.36), darkTeak, x, 0.02, 0));
  });
  group.add(pole(mats, new THREE.Vector3(-half - 0.05, top, 0), new THREE.Vector3(half + 0.05, top, 0), 0.022));
  const sheet = new THREE.Group();
  sheet.add(moriSheet(mats));
  sheet.add(...map(PRACTICE, ([i, j]) => waxDot(includes(PRACTICE_BAD, i) ? waxBad : wax, i, j)));
  sheet.add(...map(PRACTICE_BAD, (i) => place(new THREE.BoxGeometry(GRID.cell * 0.7, 0.05, 0.04), ribbonCoral, cellAt(i, 0).x, -CLOTH_H / 2 - 0.07, 0.03)));
  sheet.position.y = SHEET_Y;
  group.add(sheet);
  return group;
}

/** Wax dots on a strip holding columns [from, to): positions relative to the strip's centre. */
function stripDots(mats: BatikMats, from: number, to: number) {
  const cols = filter(map(VALUES, (j, i) => [i, j] as const), ([i]) => i >= from && i < to);
  return map(cols, ([i, j]) => {
    const dot = waxDot(mats.wax, i, j);
    dot.position.x = (i - from - (to - from - 1) / 2) * GRID.cell;
    return dot;
  });
}

/** A pair of tailor's scissors lying open: two steel blades and two copper ring handles. */
function scissors(mats: BatikMats) {
  const { iron, copper } = mats;
  const group = new THREE.Group();
  forEach([-1, 1], (side) => {
    const blade = place(new THREE.BoxGeometry(0.3, 0.012, 0.03), iron, 0.14, 0.01, 0);
    const ring = place(new THREE.TorusGeometry(0.04, 0.01, 6, 16), copper, -0.06, 0.01, side * 0.04);
    ring.rotation.x = Math.PI / 2;
    const arm = new THREE.Group();
    arm.add(blade, ring);
    arm.rotation.y = side * 0.18;
    group.add(arm);
  });
  return group;
}

/**
 * Step 5 · restriction f↾C: the cloth is cut along the charcoal lines of the columns. The strip of
 * C = {b, h} slides forward with its dots and all three dye rows; the strips of j and k stay behind.
 */
export function makeCutStrips(mats: BatikMats) {
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(CLOTH_W + 0.5, 0.05, CLOTH_H + 0.6), mats.teak, 0, 0.025, 0));
  const pieces: [number, number, number][] = [[0, 1, -0.12], [CUT[0], CUT[1] + 1, 0.2], [3, 4, -0.12]];
  forEach(pieces, ([from, to, dz]) => {
    const strip = new THREE.Group();
    strip.add(moriStrip(mats, from, to), ...stripDots(mats, from, to));
    strip.rotation.x = -Math.PI / 2;
    const cx = cellAt(from, 0).x + ((to - from - 1) * GRID.cell) / 2 + Math.sign(from - CUT[0]) * 0.08;
    strip.position.set(cx, 0.056 + (from === CUT[0] ? 0.004 : 0), dz);
    group.add(strip);
  });
  const tool = scissors(mats);
  tool.position.set(CLOTH_W / 2 + 0.05, 0.06, CLOTH_H / 2 + 0.12);
  tool.rotation.y = 0.6;
  group.add(tool);
  return group;
}
