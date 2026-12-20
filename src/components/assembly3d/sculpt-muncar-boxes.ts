import * as THREE from "three";
import { filter, forEach, map, size } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMaterials } from "./sculpt-muncar-materials";
import { HARIS_SLIPS, PLATE_HEIGHT, RABU_SLIP, RACK, RACK_BALANCES, plateNumber, rackX } from "./sculpt-muncar-example";
import { makeSumi } from "./sculpt-muncar-figures";
import { balanceOf } from "@/components/formats/labs/integer-math";
import type { IntegerSlip } from "@/data/schema/integers-lab";

const BOX = { width: 0.25, height: 0.17, depth: 0.26 };
const RACK_TOP = 0.26;
/** The slips filed so far: Haris's Monday and Tuesday slips in box −2, his Wednesday slip in box +5. */
const FILED = [...HARIS_SLIPS, RABU_SLIP];

/** Red ink for a debt, blue for a surplus, brown for a balance of nought. */
const inkOf = (balance: number) => {
  if (balance === 0) return "#6b4a10";
  return balance < 0 ? "#8a3a26" : "#1f4f73";
};

/** One open box of thin planks with a painted plate of its balance hung on the front. */
function box(materials: MuncarMaterials, balance: number) {
  const { boxWood, darkTeak, paper } = materials;
  const group = new THREE.Group();
  const walls: [number, number, number, number, number][] = [
    [BOX.width, BOX.height, 0.015, 0, BOX.depth / 2],
    [BOX.width, BOX.height, 0.015, 0, -BOX.depth / 2],
    [0.015, BOX.height, BOX.depth, BOX.width / 2, 0],
    [0.015, BOX.height, BOX.depth, -BOX.width / 2, 0],
  ];
  const addWall = ([first, second, third, x, z]: [number, number, number, number, number]) =>
    group.add(place(new THREE.BoxGeometry(first, second, third), boxWood, x, BOX.height / 2, z));
  forEach(walls, addWall);
  group.add(place(new THREE.BoxGeometry(BOX.width, 0.012, BOX.depth), boxWood, 0, 0.006, 0));
  const ink = inkOf(balance);
  const plate = muncarPlate(plateNumber(balance), RACK.gap - 0.04, PLATE_HEIGHT, ink);
  plate.position.set(0, BOX.height + 0.05 + PLATE_HEIGHT / 2, BOX.depth / 2);
  plate.rotation.x = -0.35;
  group.add(plate, place(new THREE.BoxGeometry(0.02, 0.2, 0.02), darkTeak, 0, BOX.height + 0.03, BOX.depth / 2 - 0.02));
  const isSlipOfBalance = (slip: IntegerSlip) => balanceOf(slip) === balance;
  const slips = filter(FILED, isSlipOfBalance);
  const placeFiledSlip = (slip: IntegerSlip, index: number) => {
    const card = place(
      new THREE.BoxGeometry(0.2, 0.006, 0.14),
      paper,
      ((index % 2) - 0.5) * 0.03 * (size(slips) - 1),
      0.03 + index * 0.012,
      0
    );
    card.rotation.y = (index - 0.5) * 0.3;
    group.add(card);
  };
  forEach(slips, placeFiledSlip);
  return group;
}

/**
 * Step 5 · Mbah Sumi's rack of balance boxes −3 … +5, left to right: Juragan Haris's ⟨0, 2⟩ and ⟨4, 6⟩ lie together
 * in box −2 and his Wednesday slip ⟨7, 2⟩ in box +5; Mbah Sumi sits behind the rack. Origin at the floor's top,
 * in world x and z.
 */
export function makeBoxes(materials: MuncarMaterials) {
  const { teak, darkTeak } = materials;
  const group = new THREE.Group();
  const x0 = rackX(RACK_BALANCES[0]) - 0.2;
  const x1 = rackX(RACK_BALANCES[RACK_BALANCES.length - 1]) + 0.2;
  group.add(
    place(new THREE.BoxGeometry(x1 - x0, 0.04, BOX.depth + 0.12), teak, (x0 + x1) / 2, RACK_TOP - 0.02, RACK.z)
  );
  const placeRackSupport = (x: number) =>
    group.add(
      place(new THREE.BoxGeometry(0.05, RACK_TOP - 0.04, BOX.depth), darkTeak, x, (RACK_TOP - 0.04) / 2, RACK.z)
    );
  forEach([x0 + 0.05, (x0 + x1) / 2, x1 - 0.05], placeRackSupport);
  const createGroup = (rackBalance: number) => {
    const group = box(materials, rackBalance);
    group.position.set(rackX(rackBalance), RACK_TOP, RACK.z);
    return group;
  };
  group.add(...map(RACK_BALANCES, createGroup));
  const sumi = makeSumi(materials);
  sumi.position.set((x0 + x1) / 2, 0, RACK.z - 0.45);
  group.add(sumi);
  return group;
}
