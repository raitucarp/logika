import * as THREE from "three";
import { forEach, map, range, zip } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-materials";
import { screenTag, type SaltMaterials } from "./sculpt-salt-materials";
import { panText, triangle, walkOf, zigPan } from "@/components/formats/labs/zig-math";
import type { Pan } from "@/components/formats/labs/zig-math";

const ROWS = 4;
const BAY_WIDTH = 0.3;
const BAY_HEIGHT = 0.3;
const DEPTH = 0.22;
const FOOT = 0.1;

/** Centre of the bay for row r (a pair, top to bottom) and column k (left to right). */
const bayAt = (row: number, column: number) =>
  new THREE.Vector3((column - (ROWS - 1) / 2) * BAY_WIDTH, FOOT + (ROWS - 1 - row) * BAY_HEIGHT + BAY_HEIGHT / 2, 0);

/** A bulging sack of salt, tied at the top. */
function sack(materials: SaltMaterials) {
  const { sack: sackMaterial } = materials;
  const group = new THREE.Group();
  const body = place(new THREE.SphereGeometry(0.08, 14, 10), sackMaterial, 0, 0.06, 0);
  body.scale.set(1, 0.95, 0.85);
  group.add(body, place(new THREE.CylinderGeometry(0.018, 0.03, 0.04, 8), sackMaterial, 0, 0.14, 0));
  return group;
}

const toCordPoint = ({ row, column }: Pan) => bayAt(row, column).add(new THREE.Vector3(0, 0.02, DEPTH / 2 + 0.03));

/**
 * Step 6 · the warehouse rack of triples: rows named by the pairs in zig-zag order ⟨0,0⟩, ⟨0,1⟩, ⟨1,0⟩, ⟨0,2⟩,
 * columns by k = 0 … 3. Sacks fill the bays of the first four diagonals, and a gold cord zig-zags through
 * them: ⟨⟨n, m⟩, k⟩ gets its number just as a pair does.
 */
export function makeTriplesRack(materials: SaltMaterials) {
  const { darkTeak, teak, ropeGold } = materials;
  const group = new THREE.Group();
  const width = ROWS * BAY_WIDTH;
  const height = FOOT + ROWS * BAY_HEIGHT;
  const placeRackDivider = (row: number) => {
    group.add(place(new THREE.BoxGeometry(0.03, height, DEPTH), darkTeak, (row - ROWS / 2) * BAY_WIDTH, height / 2, 0));
    group.add(place(new THREE.BoxGeometry(width + 0.03, 0.025, DEPTH), teak, 0, FOOT + row * BAY_HEIGHT, 0));
  };
  forEach(range(ROWS + 1), placeRackDivider);
  group.add(place(new THREE.BoxGeometry(width + 0.03, height, 0.015), teak, 0, height / 2, -DEPTH / 2));

  const filled = walkOf("zigzag", triangle(ROWS));
  const placeBaySack = ({ row, column }: Pan) => {
    const otherGroup = sack(materials);
    otherGroup.position.copy(bayAt(row, column)).setY(FOOT + (ROWS - 1 - row) * BAY_HEIGHT + 0.015);
    group.add(otherGroup);
  };
  forEach(filled, placeBaySack);
  const placeRowTags = (row: number) => {
    const side = row % 2 === 0 ? -1 : 1;
    const panTag = screenTag(panText(zigPan(row)), "#1f5c6e");
    panTag.position
      .copy(bayAt(row, side < 0 ? 0 : ROWS - 1))
      .add(new THREE.Vector3(side * (BAY_WIDTH * 0.5 + 0.34), 0, DEPTH / 2));
    const countTag = screenTag(String(row), "#8a3b2b");
    countTag.position
      .copy(bayAt(0, row))
      .add(new THREE.Vector3(0, BAY_HEIGHT * 0.5 + (side < 0 ? 0.16 : 0.8), DEPTH / 2));
    group.add(panTag, countTag);
  };
  /** Row tags alternate sides and column tags alternate heights, so neighbouring tags never cover each other. */
  forEach(range(ROWS), placeRowTags);

  const cord = map(filled, toCordPoint);
  const addCordSegment = ([first, second]: [THREE.Vector3 | undefined, THREE.Vector3 | undefined]) => {
    if (first && second) group.add(rod(ropeGold, first, second, 0.008));
  };
  forEach(zip(cord, cord.slice(1)), addCordSegment);
  return group;
}
