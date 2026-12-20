import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { RUNNING_LIST, diagonalBits, patternOf } from "@/components/formats/labs/red-math";
import { COUNT, plate, type CannonMaterials } from "./sculpt-cannon-materials";
import type { RedSetRule } from "@/data/schema/reduction-lab";
import type { Bit } from "@/components/formats/labs/red-math";

/** Kak Ros's board: lamp spacing, and the board's size (six rows of the list plus the diagonal row). */
export const LAMP = 0.2;

export const BOARD_WIDTH = COUNT * LAMP + 0.42;

export const BOARD_HEIGHT = (COUNT + 1) * LAMP + 0.26;

/** Centre of the lamp in row r (r = COUNT is the diagonal row) and place c, in the board's frame (front at z = 0). */
export const lampAt = (row: number, column: number) =>
  new THREE.Vector3(
    0.12 + (column - (COUNT - 1) / 2) * LAMP,
    BOARD_HEIGHT - 0.2 - row * LAMP - (row === COUNT ? 0.06 : 0),
    0.03
  );

const createRow = (rule: RedSetRule) => patternOf(rule, COUNT);

/** Step 5 · Kak Ros's record board on the far bank: row k holds the pattern f(Z_k) of Iman's list, a lamp lit for each 1. Origin at its foot. */
export function makeRecordBoard(materials: CannonMaterials) {
  const { darkTeak, lampOn, lampOff } = materials;
  const group = new THREE.Group();
  const lift = 0.25;
  group.add(place(new THREE.BoxGeometry(BOARD_WIDTH, BOARD_HEIGHT, 0.04), darkTeak, 0, lift + BOARD_HEIGHT / 2, -0.02));
  const placeSide = (side: number) =>
    place(
      new THREE.BoxGeometry(0.05, lift + 0.05, 0.05),
      darkTeak,
      (side * BOARD_WIDTH) / 2.3,
      (lift + 0.05) / 2,
      -0.02
    );
  group.add(...map([-1, 1], placeSide));
  const rows = map(RUNNING_LIST, createRow);
  const createLampRow = (bits: Bit[], index: number) => {
    const placeBit = (bit: Bit, otherIndex: number) => {
      const vector = lampAt(index, otherIndex);
      return place(
        new THREE.SphereGeometry(0.045, 12, 10),
        bit === 1 ? lampOn : lampOff,
        vector.x,
        vector.y + lift,
        vector.z
      );
    };
    return map(bits, placeBit);
  };
  group.add(...flatMap(rows, createLampRow));
  const placeRowPlate = (index: number) => {
    const tag = plate(`Z${index + 1}`, "#5b3a22", "#f1e3c4", 0.14, 0.08);
    const vector = lampAt(index, 0);
    tag.position.set(vector.x - 0.2, vector.y + lift, 0.02);
    group.add(tag);
  };
  forEach(range(COUNT), placeRowPlate);
  return group;
}

/**
 * Step 6 · the diagonal pattern: a teal ring round place k of row k, and a row of lanterns under the board
 * lit where n ∉ Zₙ (here cannons 3 and 6). It differs from every row of the list at that row's own place.
 */
export function makeDiagonal(materials: CannonMaterials) {
  const { teal, flip, lampOff } = materials;
  const group = new THREE.Group();
  const lift = 0.25;
  const placeDiagonalRing = (index: number) => {
    const vector = lampAt(index, index);
    return place(new THREE.TorusGeometry(0.075, 0.01, 6, 24), teal, vector.x, vector.y + lift, vector.z + 0.01);
  };
  group.add(...map(range(COUNT), placeDiagonalRing));
  const placeFlippedLantern = (bit: Bit, index: number) => {
    const vector = lampAt(COUNT, index);
    group.add(
      place(
        new THREE.OctahedronGeometry(0.06, 0),
        bit === 1 ? flip : lampOff,
        vector.x,
        vector.y + lift,
        vector.z + 0.02
      )
    );
  };
  forEach(diagonalBits(RUNNING_LIST), placeFlippedLantern);
  return group;
}
