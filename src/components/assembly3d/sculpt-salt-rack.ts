import * as THREE from "three";
import { forEach, map, range, zip } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { screenTag, type SaltMats } from "./sculpt-salt-mats";
import { panText, triangle, walkOf, zigPan } from "@/components/formats/labs/zig-math";

const ROWS = 4;
const BAY_W = 0.3;
const BAY_H = 0.3;
const DEPTH = 0.22;
const FOOT = 0.1;

/** Centre of the bay for row r (a pair, top to bottom) and column k (left to right). */
const bayAt = (r: number, k: number) => new THREE.Vector3((k - (ROWS - 1) / 2) * BAY_W, FOOT + (ROWS - 1 - r) * BAY_H + BAY_H / 2, 0);

/** A bulging sack of salt, tied at the top. */
function sack(mats: SaltMats) {
  const { sack: sackMat } = mats;
  const group = new THREE.Group();
  const body = place(new THREE.SphereGeometry(0.08, 14, 10), sackMat, 0, 0.06, 0);
  body.scale.set(1, 0.95, 0.85);
  group.add(body, place(new THREE.CylinderGeometry(0.018, 0.03, 0.04, 8), sackMat, 0, 0.14, 0));
  return group;
}

/**
 * Step 6 · the warehouse rack of triples: rows named by the pairs in zig-zag order ⟨0,0⟩, ⟨0,1⟩, ⟨1,0⟩, ⟨0,2⟩,
 * columns by k = 0 … 3. Sacks fill the bays of the first four diagonals, and a gold cord zig-zags through
 * them: ⟨⟨n, m⟩, k⟩ gets its number just as a pair does.
 */
export function makeTriplesRack(mats: SaltMats) {
  const { darkTeak, teak, ropeGold } = mats;
  const group = new THREE.Group();
  const width = ROWS * BAY_W;
  const height = FOOT + ROWS * BAY_H;
  forEach(range(ROWS + 1), (i) => {
    group.add(place(new THREE.BoxGeometry(0.03, height, DEPTH), darkTeak, (i - ROWS / 2) * BAY_W, height / 2, 0));
    group.add(place(new THREE.BoxGeometry(width + 0.03, 0.025, DEPTH), teak, 0, FOOT + i * BAY_H, 0));
  });
  group.add(place(new THREE.BoxGeometry(width + 0.03, height, 0.015), teak, 0, height / 2, -DEPTH / 2));

  const filled = walkOf("zigzag", triangle(ROWS));
  forEach(filled, ({ n: r, m: k }) => {
    const s = sack(mats);
    s.position.copy(bayAt(r, k)).setY(FOOT + (ROWS - 1 - r) * BAY_H + 0.015);
    group.add(s);
  });
  /** Row tags alternate sides and column tags alternate heights, so neighbouring tags never cover each other. */
  forEach(range(ROWS), (r) => {
    const side = r % 2 === 0 ? -1 : 1;
    const t = screenTag(panText(zigPan(r)), "#1f5c6e");
    t.position.copy(bayAt(r, side < 0 ? 0 : ROWS - 1)).add(new THREE.Vector3(side * (BAY_W * 0.5 + 0.34), 0, DEPTH / 2));
    const c = screenTag(String(r), "#8a3b2b");
    c.position.copy(bayAt(0, r)).add(new THREE.Vector3(0, BAY_H * 0.5 + (side < 0 ? 0.16 : 0.8), DEPTH / 2));
    group.add(t, c);
  });

  const cord = map(filled, ({ n, m }) => bayAt(n, m).add(new THREE.Vector3(0, 0.02, DEPTH / 2 + 0.03)));
  forEach(zip(cord, cord.slice(1)), ([a, b]) => {
    if (a && b) group.add(rod(ropeGold, a, b, 0.008));
  });
  return group;
}
