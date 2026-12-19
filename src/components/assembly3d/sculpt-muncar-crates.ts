import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMats } from "./sculpt-muncar-mats";
import { PLATE_H, RABU_SLIP, STACKS } from "./sculpt-muncar-example";
import { makeWahyu } from "./sculpt-muncar-figures";

const CRATE = { w: 0.32, h: 0.12, d: 0.26 };

/** A fibre crate with a rim and a layer of ice; a crate in also shows two fish on the ice. Its bottom is at y = 0. */
export function crate(mats: MuncarMats, body: THREE.Material, hasFish: boolean) {
  const { ice, fish } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(CRATE.w, CRATE.h * 0.85, CRATE.d), body, 0, CRATE.h * 0.425, 0));
  group.add(place(new THREE.BoxGeometry(CRATE.w + 0.012, 0.018, CRATE.d + 0.012), body, 0, CRATE.h * 0.9, 0));
  group.add(place(new THREE.BoxGeometry(CRATE.w * 0.86, 0.012, CRATE.d * 0.82), ice, 0, CRATE.h * 0.86, 0));
  forEach(hasFish ? [-1, 1] : [], (s) => {
    const one = place(new THREE.CapsuleGeometry(0.017, 0.12, 3, 8), fish, s * 0.05, CRATE.h * 0.92, s * 0.03);
    one.rotation.z = Math.PI / 2;
    group.add(one);
  });
  return group;
}

/** A stack of n crates at x, z on the floor. */
function stack(mats: MuncarMats, body: THREE.Material, hasFish: boolean, n: number, x: number, z: number) {
  return map(range(n), (i) => {
    const c = crate(mats, body, hasFish);
    c.position.set(x, i * (CRATE.h + 0.006), z);
    c.rotation.y = ((i % 3) - 1) * 0.05;
    return c;
  });
}

/**
 * Step 3 · Juragan Haris's Wednesday slip ⟨7, 2⟩: seven blue crates of fish in and two red crates of ice out,
 * stacked side by side, the slip itself on a little stand in front of them, and Wahyu with one more crate on his
 * shoulder. Origin at the floor's top, in world x and z.
 */
export function makeCrates(mats: MuncarMats) {
  const { crateIn, crateOut, darkTeak } = mats;
  const group = new THREE.Group();
  group.add(...stack(mats, crateIn, true, RABU_SLIP.masuk, STACKS.inX, STACKS.z));
  group.add(...stack(mats, crateOut, false, RABU_SLIP.keluar, STACKS.outX, STACKS.z));
  const mid = (STACKS.inX + STACKS.outX) / 2;
  group.add(place(new THREE.BoxGeometry(0.04, 0.24, 0.04), darkTeak, mid, 0.12, STACKS.z + 0.34));
  const plate = muncarPlate(`⟨${RABU_SLIP.masuk}, ${RABU_SLIP.keluar}⟩`, 0.8, PLATE_H, "#3b2414", "#fbf6ea");
  plate.position.set(mid, 0.24 + PLATE_H / 2, STACKS.z + 0.36);
  plate.rotation.x = -0.4;
  group.add(plate);
  const wahyu = makeWahyu(mats);
  wahyu.position.set(STACKS.outX + 0.55, 0, STACKS.z + 0.15);
  wahyu.rotation.y = -0.6;
  group.add(wahyu);
  return group;
}
