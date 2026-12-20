import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMaterials } from "./sculpt-muncar-materials";
import { PLATE_HEIGHT, RABU_SLIP, STACKS } from "./sculpt-muncar-example";
import { makeWahyu } from "./sculpt-muncar-figures";

const CRATE = { width: 0.32, height: 0.12, depth: 0.26 };

/** A fibre crate with a rim and a layer of ice; a crate in also shows two fish on the ice. Its bottom is at y = 0. */
export function crate(materials: MuncarMaterials, body: THREE.Material, hasFish: boolean) {
  const { ice, fish } = materials;
  const group = new THREE.Group();
  group.add(
    place(new THREE.BoxGeometry(CRATE.width, CRATE.height * 0.85, CRATE.depth), body, 0, CRATE.height * 0.425, 0)
  );
  group.add(
    place(new THREE.BoxGeometry(CRATE.width + 0.012, 0.018, CRATE.depth + 0.012), body, 0, CRATE.height * 0.9, 0)
  );
  group.add(
    place(new THREE.BoxGeometry(CRATE.width * 0.86, 0.012, CRATE.depth * 0.82), ice, 0, CRATE.height * 0.86, 0)
  );
  const placeFishOnIce = (side: number) => {
    const one = place(
      new THREE.CapsuleGeometry(0.017, 0.12, 3, 8),
      fish,
      side * 0.05,
      CRATE.height * 0.92,
      side * 0.03
    );
    one.rotation.z = Math.PI / 2;
    group.add(one);
  };
  forEach(hasFish ? [-1, 1] : [], placeFishOnIce);
  return group;
}

/** A stack of n crates at x, z on the floor. */
function stack(
  materials: MuncarMaterials,
  body: THREE.Material,
  hasFish: boolean,
  crateCount: number,
  x: number,
  z: number
) {
  const createGroup = (index: number) => {
    const group = crate(materials, body, hasFish);
    group.position.set(x, index * (CRATE.height + 0.006), z);
    group.rotation.y = ((index % 3) - 1) * 0.05;
    return group;
  };
  return map(range(crateCount), createGroup);
}

/**
 * Step 3 · Juragan Haris's Wednesday slip ⟨7, 2⟩: seven blue crates of fish in and two red crates of ice out,
 * stacked side by side, the slip itself on a little stand in front of them, and Wahyu with one more crate on his
 * shoulder. Origin at the floor's top, in world x and z.
 */
export function makeCrates(materials: MuncarMaterials) {
  const { crateIn, crateOut, darkTeak } = materials;
  const group = new THREE.Group();
  group.add(...stack(materials, crateIn, true, RABU_SLIP.masuk, STACKS.inX, STACKS.z));
  group.add(...stack(materials, crateOut, false, RABU_SLIP.keluar, STACKS.outX, STACKS.z));
  const mid = (STACKS.inX + STACKS.outX) / 2;
  group.add(place(new THREE.BoxGeometry(0.04, 0.24, 0.04), darkTeak, mid, 0.12, STACKS.z + 0.34));
  const plate = muncarPlate(`⟨${RABU_SLIP.masuk}, ${RABU_SLIP.keluar}⟩`, 0.8, PLATE_HEIGHT, "#3b2414", "#fbf6ea");
  plate.position.set(mid, 0.24 + PLATE_HEIGHT / 2, STACKS.z + 0.36);
  plate.rotation.x = -0.4;
  group.add(plate);
  const wahyu = makeWahyu(materials);
  wahyu.position.set(STACKS.outX + 0.55, 0, STACKS.z + 0.15);
  wahyu.rotation.y = -0.6;
  group.add(wahyu);
  return group;
}
