import * as THREE from "three";
import { filter, forEach, includes, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import {
  CLOTH_HEIGHT,
  CLOTH_WIDTH,
  GRID,
  VALUES,
  cellAt,
  moriSheet,
  moriStrip,
  pole,
  waxDot,
  type BatikMaterials,
} from "./sculpt-batik-materials";

const LOW = 0.22;
const SHEET_Y = LOW + CLOTH_HEIGHT / 2;
/** Laras's practice cloth L = {⟨j, n⟩, ⟨b, m⟩, ⟨k, n⟩, ⟨k, s⟩}: column k twice, column h bare. */
const PRACTICE: [number, number][] = [
  [0, 0],
  [1, 2],
  [3, 0],
  [3, 1],
];
const PRACTICE_BAD = [2, 3];
/** Columns cut out for the customer from Semarang: C = {b, h}. */
const CUT = [1, 2];

/**
 * Step 4 · the practice rack: Laras's first cloth hangs on a bamboo rack. Column k holds two dots
 * (Lkn and Lks with n ≠ s) and column h none, so red tags hang under both: L is not a graph.
 */
export function makePracticeRack(materials: BatikMaterials) {
  const { darkTeak, waxBad, wax, ribbonCoral } = materials;
  const group = new THREE.Group();
  const half = CLOTH_WIDTH / 2 + 0.14;
  const top = SHEET_Y + CLOTH_HEIGHT / 2 + 0.06;
  const addRackPost = (x: number) => {
    group.add(pole(materials, new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, top + 0.04, 0), 0.026));
    group.add(place(new THREE.BoxGeometry(0.07, 0.04, 0.36), darkTeak, x, 0.02, 0));
  };
  forEach([-half, half], addRackPost);
  group.add(pole(materials, new THREE.Vector3(-half - 0.05, top, 0), new THREE.Vector3(half + 0.05, top, 0), 0.022));
  const sheet = new THREE.Group();
  sheet.add(moriSheet(materials));
  const placePracticeDot = ([index, innerIndex]: [number, number]) =>
    waxDot(includes(PRACTICE_BAD, index) ? waxBad : wax, index, innerIndex);
  sheet.add(...map(PRACTICE, placePracticeDot));
  const placeColumn = (column: number) =>
    place(
      new THREE.BoxGeometry(GRID.cell * 0.7, 0.05, 0.04),
      ribbonCoral,
      cellAt(column, 0).x,
      -CLOTH_HEIGHT / 2 - 0.07,
      0.03
    );
  sheet.add(...map(PRACTICE_BAD, placeColumn));
  sheet.position.y = SHEET_Y;
  group.add(sheet);
  return group;
}

const createColumn = (value: number, index: number) => [index, value] as const;

/** Wax dots on a strip holding columns [from, to): positions relative to the strip's centre. */
function stripDots(materials: BatikMaterials, from: number, to: number) {
  const isColumnInStrip = ([index]: readonly [number, number]) => index >= from && index < to;
  const columns = filter(map(VALUES, createColumn), isColumnInStrip);
  const createDot = ([index, innerIndex]: readonly [number, number]) => {
    const dot = waxDot(materials.wax, index, innerIndex);
    dot.position.x = (index - from - (to - from - 1) / 2) * GRID.cell;
    return dot;
  };
  return map(columns, createDot);
}

/** A pair of tailor's scissors lying open: two steel blades and two copper ring handles. */
function scissors(materials: BatikMaterials) {
  const { iron, copper } = materials;
  const group = new THREE.Group();
  const addScissorHalf = (side: number) => {
    const blade = place(new THREE.BoxGeometry(0.3, 0.012, 0.03), iron, 0.14, 0.01, 0);
    const ring = place(new THREE.TorusGeometry(0.04, 0.01, 6, 16), copper, -0.06, 0.01, side * 0.04);
    ring.rotation.x = Math.PI / 2;
    const arm = new THREE.Group();
    arm.add(blade, ring);
    arm.rotation.y = side * 0.18;
    group.add(arm);
  };
  forEach([-1, 1], addScissorHalf);
  return group;
}

/**
 * Step 5 · restriction f↾C: the cloth is cut along the charcoal lines of the columns. The strip of
 * C = {b, h} slides forward with its dots and all three dye rows; the strips of j and k stay behind.
 */
export function makeCutStrips(materials: BatikMaterials) {
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(CLOTH_WIDTH + 0.5, 0.05, CLOTH_HEIGHT + 0.6), materials.teak, 0, 0.025, 0));
  const pieces: [number, number, number][] = [
    [0, 1, -0.12],
    [CUT[0], CUT[1] + 1, 0.2],
    [3, 4, -0.12],
  ];
  const placeCutStrip = ([from, to, deltaZ]: [number, number, number]) => {
    const strip = new THREE.Group();
    strip.add(moriStrip(materials, from, to), ...stripDots(materials, from, to));
    strip.rotation.x = -Math.PI / 2;
    const centerX = cellAt(from, 0).x + ((to - from - 1) * GRID.cell) / 2 + Math.sign(from - CUT[0]) * 0.08;
    strip.position.set(centerX, 0.056 + (from === CUT[0] ? 0.004 : 0), deltaZ);
    group.add(strip);
  };
  forEach(pieces, placeCutStrip);
  const tool = scissors(materials);
  tool.position.set(CLOTH_WIDTH / 2 + 0.05, 0.06, CLOTH_HEIGHT / 2 + 0.12);
  tool.rotation.y = 0.6;
  group.add(tool);
  return group;
}
