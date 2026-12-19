import * as THREE from "three";
import { filter, flatMap, forEach, map, range, some } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import type { KerinciMats } from "./sculpt-kerinci-mats";
import { STRONG, type KerinciPair } from "./sculpt-kerinci-example";

/** The window of pairs on the board, the gap between pegs, and the board's size and height. */
const A = 6;
const B = 4;
const GAP = 0.13;
export const BOARD_W = 1.95;
export const BOARD_H = 1.36;
export const BOARD_BOTTOM = 0.56;

/** Where peg ⟨a, b⟩ stands on the board's face (board-local, origin at the board's centre). */
const pegAt = ({ a, b }: KerinciPair) => new THREE.Vector3(a * GAP, b * GAP, 0.03);

/** The members of p's class inside the window, both directions. */
export const classOnBoard = ({ a, b }: KerinciPair) =>
  filter(flatMap(range(1, A + 1), (k) => [{ a: a * k, b: b * k }, { a: -a * k, b: -b * k }]), ({ a, b }) => Math.abs(a) <= A && Math.abs(b) <= B);

/**
 * Step 2 · the pegboard of pairs on two legs: a peg for every ⟨a, b⟩ with −6 ≤ a ≤ 6 and −4 ≤ b ≤ 4, except the
 * row b = 0, which is painted red (no blend has no water); the pegs of the class [3, 2] are gilded and a gold
 * cord runs through them and the origin, the class as a line in both directions. Origin on the terrace.
 */
export function makePegboard(mats: KerinciMats) {
  const { board, darkTeak, forbid, peg: pegMat, pegGold, cordGold } = mats;
  const group = new THREE.Group();
  const face = new THREE.Group();
  face.position.set(0, BOARD_BOTTOM + BOARD_H / 2, 0);
  face.add(place(new THREE.BoxGeometry(BOARD_W, BOARD_H, 0.04), board, 0, 0, 0));
  face.add(place(new THREE.BoxGeometry(BOARD_W + 0.06, BOARD_H + 0.06, 0.03), darkTeak, 0, 0, -0.02));
  face.add(place(new THREE.BoxGeometry((2 * A + 1) * GAP, 0.05, 0.012), forbid, 0, 0, 0.025));
  face.add(place(new THREE.BoxGeometry(0.012, (2 * B + 1) * GAP, 0.008), pegMat, 0, 0, 0.022));
  const goldenPairs = classOnBoard(STRONG);
  forEach(range(-B, B + 1), (b) =>
    forEach(range(-A, A + 1), (a) => {
      if (b === 0) return;
      const isGolden = some(goldenPairs, { a, b });
      const pegRadius = isGolden ? 0.026 : 0.013;
      const pegLength = isGolden ? 0.08 : 0.05;
      const pegGeometry = new THREE.CylinderGeometry(pegRadius, pegRadius, pegLength, 10);
      const peg = place(pegGeometry, isGolden ? pegGold : pegMat, 0, 0, 0);
      peg.rotation.x = Math.PI / 2;
      peg.position.copy(pegAt({ a, b }));
      face.add(peg);
    })
  );
  const k = Math.min((A + 0.4) / STRONG.a, (B + 0.4) / STRONG.b);
  const end = pegAt({ a: STRONG.a * k, b: STRONG.b * k });
  const cord = place(new THREE.CylinderGeometry(0.008, 0.008, end.length() * 2, 8), cordGold, 0, 0, 0.06);
  cord.rotation.z = Math.atan2(end.y, end.x) - Math.PI / 2;
  face.add(cord);
  group.add(face, ...map([-1, 1], (side) => place(new THREE.BoxGeometry(0.06, BOARD_BOTTOM + 0.2, 0.06), darkTeak, side * (BOARD_W / 2 - 0.15), (BOARD_BOTTOM + 0.2) / 2, -0.04)));
  return group;
}
