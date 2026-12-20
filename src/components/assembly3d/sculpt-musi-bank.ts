import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { place } from "./sculpt-mirror-shelf";
import type { MusiMaterials } from "./sculpt-musi-materials";
import { makeAyu, makeDullah, makeKemas } from "./sculpt-musi-figures";
import { WATER } from "./sculpt-musi-example";

/** The left bank ends here; the river runs from it to the right edge of the scene. */
const BANK_EDGE = -1.4;
/** Height of the stall's floor above the bank, and its size. */
const DECK = { y: 0.22, width: 1.1, depth: 1.3 };

/**
 * The ground of the scene (not a part): the left bank of Seberang Ulu, the brown-green Musi with its bed, the far
 * bank of Seberang Ilir, and the red Ampera bridge with its two towers across the back.
 */
export function buildMusiBase(root: THREE.Group, materials: MusiMaterials, floorY: number) {
  const riverWidth = 2.65 - BANK_EDGE;
  const bed = place(
    new THREE.BoxGeometry(riverWidth, 0.12, 3.6),
    materials.beam,
    (BANK_EDGE + 2.65) / 2,
    floorY - 0.06,
    -0.3
  );
  const water = place(
    new THREE.BoxGeometry(riverWidth, 0.02, 3.6),
    materials.water,
    (BANK_EDGE + 2.65) / 2,
    floorY + WATER,
    -0.3
  );
  const bank = place(
    new THREE.BoxGeometry(2.65 + BANK_EDGE + 0.05, 0.22, 3.6),
    materials.bank,
    (-2.65 + BANK_EDGE) / 2,
    floorY + 0.05,
    -0.3
  );
  const grass = place(new THREE.BoxGeometry(5.5, 0.05, 0.5), materials.grass, 0, floorY + 0.14, -2.35);
  const farBank = place(new THREE.BoxGeometry(5.5, 0.22, 0.55), materials.bank, 0, floorY + 0.03, -2.35);
  const createTower = (x: number) => [
    place(new THREE.BoxGeometry(0.12, 1.5, 0.12), materials.bridge, x, floorY + 0.75, -1.95),
    place(new THREE.BoxGeometry(0.34, 0.07, 0.16), materials.bridge, x, floorY + 1.45, -1.95),
  ];
  const towers = flatMap([-0.6, 1.7], createTower);
  const span = place(new THREE.BoxGeometry(5.4, 0.08, 0.3), materials.bridge, 0, floorY + 0.62, -1.95);
  addAll(root, bed, water, bank, farBank, grass, ...towers, span);
}

/** A glass of black coffee on a saucer. */
const coffee = ({ cup, coffee }: MusiMaterials, x: number, z: number) =>
  addAll(
    new THREE.Group(),
    place(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 14), cup, x, 0.005, z),
    place(new THREE.CylinderGeometry(0.028, 0.024, 0.07, 12), cup, x, 0.045, z),
    place(new THREE.CylinderGeometry(0.025, 0.025, 0.005, 12), coffee, x, 0.075, z)
  );

/**
 * Step 1 · the coffee stall on the bank: a raised plank floor on short posts, a zinc lean-to roof at the back, a
 * low table with two glasses of coffee and a plate of pempek with its bowl of cuko; Pak Kemas on the bench, Ayu
 * beside him with her notebook, Mang Dullah with his tray, facing the river. Origin on the bank under the floor.
 */
export function makeKedai(materials: MusiMaterials) {
  const group = new THREE.Group();
  const floor = place(new THREE.BoxGeometry(DECK.width, 0.05, DECK.depth), materials.teak, 0, DECK.y, 0);
  const placeFloorPost = ([screenX, size]: number[]) =>
    place(
      new THREE.BoxGeometry(0.06, DECK.y, 0.06),
      materials.darkTeak,
      screenX * (DECK.width / 2 - 0.05),
      DECK.y / 2,
      size * (DECK.depth / 2 - 0.05)
    );
  const posts = map(
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    placeFloorPost
  );
  const createRoofPost = (side: number) =>
    place(
      new THREE.BoxGeometry(0.05, 0.75, 0.05),
      materials.darkTeak,
      side * (DECK.width / 2 - 0.05),
      DECK.y + 0.37,
      -DECK.depth / 2 + 0.05
    );
  const roofPosts = map([-1, 1], createRoofPost);
  const roof = place(
    new THREE.BoxGeometry(DECK.width + 0.12, 0.025, 0.6),
    materials.zinc,
    0,
    DECK.y + 0.72,
    -DECK.depth / 2 + 0.25
  );
  roof.rotation.x = 0.35;
  const top = DECK.y + 0.025;
  const placeTableLeg = ([screenX, size]: number[]) =>
    place(new THREE.BoxGeometry(0.03, 0.2, 0.03), materials.darkTeak, screenX * 0.22, 0.1, size * 0.13);
  const table = addAll(
    new THREE.Group(),
    place(new THREE.BoxGeometry(0.5, 0.03, 0.32), materials.teak, 0, 0.2, 0),
    ...map(
      [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ],
      placeTableLeg
    )
  );
  table.position.set(0.05, top, 0.15);
  const placePempekPiece = (x: number) =>
    place(new THREE.BoxGeometry(0.06, 0.025, 0.035), materials.pempek, x, 0.025, 0.01);
  const onTable = addAll(
    new THREE.Group(),
    coffee(materials, -0.15, -0.05),
    coffee(materials, 0.15, 0.06),
    place(new THREE.CylinderGeometry(0.09, 0.08, 0.015, 18), materials.cup, 0, 0.008, 0),
    place(new THREE.CylinderGeometry(0.03, 0.025, 0.03, 12), materials.cuko, 0.07, 0.03, -0.07),
    ...map([-0.04, 0.03], placePempekPiece)
  );
  onTable.position.set(0.05, top + 0.215, 0.15);
  const bench = place(new THREE.BoxGeometry(0.5, 0.04, 0.12), materials.bench, 0.05, top + 0.14, -0.2);
  const kemas = makeKemas(materials);
  kemas.position.set(0.05, top, -0.2);
  const ayu = makeAyu(materials);
  ayu.position.set(-0.38, top, 0.05);
  ayu.rotation.y = 0.6;
  const dullah = makeDullah(materials);
  dullah.position.set(0.42, top, 0.42);
  dullah.rotation.y = 0.9;
  return addAll(group, floor, ...posts, ...roofPosts, roof, table, onTable, bench, kemas, ayu, dullah);
}
