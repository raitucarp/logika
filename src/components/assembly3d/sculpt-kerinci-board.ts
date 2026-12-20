import * as THREE from "three";
import { filter, flatMap, forEach, map, range, some } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { KerinciMaterials } from "./sculpt-kerinci-materials";
import { STRONG, type KerinciPair } from "./sculpt-kerinci-example";

interface IsInsideWindowInput {
  first: number;
  second: number;
}

/** The window of pairs on the board, the gap between pegs, and the board's size and height. */
const MAX_FIRST = 6;
const MAX_SECOND = 4;
const GAP = 0.13;
export const BOARD_WIDTH = 1.95;
export const BOARD_HEIGHT = 1.36;
export const BOARD_BOTTOM = 0.56;

/** Where peg ⟨a, b⟩ stands on the board's face (board-local, origin at the board's centre). */
const pegAt = ({ numerator, denominator }: KerinciPair) => new THREE.Vector3(numerator * GAP, denominator * GAP, 0.03);

const isInsideWindow = ({ first, second }: IsInsideWindowInput) =>
  Math.abs(first) <= MAX_FIRST && Math.abs(second) <= MAX_SECOND;

/** The members of p's class inside the window, both directions. */
export const classOnBoard = ({ numerator, denominator }: KerinciPair) => {
  const createSignedMultiples = (index: number) => [
    { first: numerator * index, second: denominator * index },
    { first: -numerator * index, second: -denominator * index },
  ];
  return filter(flatMap(range(1, MAX_FIRST + 1), createSignedMultiples), isInsideWindow);
};

/**
 * Step 2 · the pegboard of pairs on two legs: a peg for every ⟨a, b⟩ with −6 ≤ a ≤ 6 and −4 ≤ b ≤ 4, except the
 * row b = 0, which is painted red (no blend has no water); the pegs of the class [3, 2] are gilded and a gold
 * cord runs through them and the origin, the class as a line in both directions. Origin on the terrace.
 */
export function makePegboard(materials: KerinciMaterials) {
  const { board, darkTeak, forbid, peg: pegMaterial, pegGold, cordGold } = materials;
  const group = new THREE.Group();
  const face = new THREE.Group();
  face.position.set(0, BOARD_BOTTOM + BOARD_HEIGHT / 2, 0);
  face.add(place(new THREE.BoxGeometry(BOARD_WIDTH, BOARD_HEIGHT, 0.04), board, 0, 0, 0));
  face.add(place(new THREE.BoxGeometry(BOARD_WIDTH + 0.06, BOARD_HEIGHT + 0.06, 0.03), darkTeak, 0, 0, -0.02));
  face.add(place(new THREE.BoxGeometry((2 * MAX_FIRST + 1) * GAP, 0.05, 0.012), forbid, 0, 0, 0.025));
  face.add(place(new THREE.BoxGeometry(0.012, (2 * MAX_SECOND + 1) * GAP, 0.008), pegMaterial, 0, 0, 0.022));
  const goldenPairs = classOnBoard(STRONG);
  const placePegRow = (index: number) => {
    const placePairPeg = (otherIndex: number) => {
      if (index === 0) return;
      const isGolden = some(goldenPairs, { first: otherIndex, second: index });
      const pegRadius = isGolden ? 0.026 : 0.013;
      const pegLength = isGolden ? 0.08 : 0.05;
      const pegGeometry = new THREE.CylinderGeometry(pegRadius, pegRadius, pegLength, 10);
      const peg = place(pegGeometry, isGolden ? pegGold : pegMaterial, 0, 0, 0);
      peg.rotation.x = Math.PI / 2;
      peg.position.copy(pegAt({ numerator: otherIndex, denominator: index }));
      face.add(peg);
    };
    return forEach(range(-MAX_FIRST, MAX_FIRST + 1), placePairPeg);
  };
  forEach(range(-MAX_SECOND, MAX_SECOND + 1), placePegRow);
  const cordScale = Math.min((MAX_FIRST + 0.4) / STRONG.numerator, (MAX_SECOND + 0.4) / STRONG.denominator);
  const end = pegAt({ numerator: STRONG.numerator * cordScale, denominator: STRONG.denominator * cordScale });
  const cord = place(new THREE.CylinderGeometry(0.008, 0.008, end.length() * 2, 8), cordGold, 0, 0, 0.06);
  cord.rotation.z = Math.atan2(end.y, end.x) - Math.PI / 2;
  face.add(cord);
  const placeSide = (side: number) =>
    place(
      new THREE.BoxGeometry(0.06, BOARD_BOTTOM + 0.2, 0.06),
      darkTeak,
      side * (BOARD_WIDTH / 2 - 0.15),
      (BOARD_BOTTOM + 0.2) / 2,
      -0.04
    );
  group.add(face, ...map([-1, 1], placeSide));
  return group;
}
