import * as THREE from "three";
import { filter, forEach, map, size } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMats } from "./sculpt-muncar-mats";
import { HARIS_SLIPS, PLATE_H, RABU_SLIP, RACK, RACK_BALANCES, plateNum, rackX } from "./sculpt-muncar-example";
import { makeSumi } from "./sculpt-muncar-figures";
import { balanceOf } from "@/components/formats/labs/int-math";

const BOX = { w: 0.25, h: 0.17, d: 0.26 };
const RACK_TOP = 0.26;
/** The slips filed so far: Haris's Monday and Tuesday slips in box −2, his Wednesday slip in box +5. */
const FILED = [...HARIS_SLIPS, RABU_SLIP];

/** Red ink for a debt, blue for a surplus, brown for a balance of nought. */
const inkOf = (balance: number) => {
  if (balance === 0) return "#6b4a10";
  return balance < 0 ? "#8a3a26" : "#1f4f73";
};

/** One open box of thin planks with a painted plate of its balance hung on the front. */
function box(mats: MuncarMats, d: number) {
  const { boxWood, darkTeak, paper } = mats;
  const group = new THREE.Group();
  const walls: [number, number, number, number, number][] = [
    [BOX.w, BOX.h, 0.015, 0, BOX.d / 2], [BOX.w, BOX.h, 0.015, 0, -BOX.d / 2],
    [0.015, BOX.h, BOX.d, BOX.w / 2, 0], [0.015, BOX.h, BOX.d, -BOX.w / 2, 0],
  ];
  forEach(walls, ([a, b, c, x, z]) => group.add(place(new THREE.BoxGeometry(a, b, c), boxWood, x, BOX.h / 2, z)));
  group.add(place(new THREE.BoxGeometry(BOX.w, 0.012, BOX.d), boxWood, 0, 0.006, 0));
  const ink = inkOf(d);
  const plate = muncarPlate(plateNum(d), RACK.gap - 0.04, PLATE_H, ink);
  plate.position.set(0, BOX.h + 0.05 + PLATE_H / 2, BOX.d / 2);
  plate.rotation.x = -0.35;
  group.add(plate, place(new THREE.BoxGeometry(0.02, 0.2, 0.02), darkTeak, 0, BOX.h + 0.03, BOX.d / 2 - 0.02));
  const slips = filter(FILED, (s) => balanceOf(s) === d);
  forEach(slips, (s, i) => {
    const card = place(new THREE.BoxGeometry(0.2, 0.006, 0.14), paper, ((i % 2) - 0.5) * 0.03 * (size(slips) - 1), 0.03 + i * 0.012, 0);
    card.rotation.y = (i - 0.5) * 0.3;
    group.add(card);
  });
  return group;
}

/**
 * Step 5 · Mbah Sumi's rack of balance boxes −3 … +5, left to right: Juragan Haris's ⟨0, 2⟩ and ⟨4, 6⟩ lie together
 * in box −2 and his Wednesday slip ⟨7, 2⟩ in box +5; Mbah Sumi sits behind the rack. Origin at the floor's top,
 * in world x and z.
 */
export function makeBoxes(mats: MuncarMats) {
  const { teak, darkTeak } = mats;
  const group = new THREE.Group();
  const x0 = rackX(RACK_BALANCES[0]) - 0.2;
  const x1 = rackX(RACK_BALANCES[RACK_BALANCES.length - 1]) + 0.2;
  group.add(place(new THREE.BoxGeometry(x1 - x0, 0.04, BOX.d + 0.12), teak, (x0 + x1) / 2, RACK_TOP - 0.02, RACK.z));
  forEach([x0 + 0.05, (x0 + x1) / 2, x1 - 0.05], (x) => group.add(place(new THREE.BoxGeometry(0.05, RACK_TOP - 0.04, BOX.d), darkTeak, x, (RACK_TOP - 0.04) / 2, RACK.z)));
  group.add(...map(RACK_BALANCES, (d) => {
    const b = box(mats, d);
    b.position.set(rackX(d), RACK_TOP, RACK.z);
    return b;
  }));
  const sumi = makeSumi(mats);
  sumi.position.set((x0 + x1) / 2, 0, RACK.z - 0.45);
  group.add(sumi);
  return group;
}
