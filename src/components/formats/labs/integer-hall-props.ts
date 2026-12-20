import * as THREE from "three";
import { forEach, times } from "lodash-es";
import { BOX, CRATE, RACK_TOP, RACK_Z, TABLE, boxX } from "./integer-hall-layout";
import { CRATE_TONE, mesh, plain } from "./integer-hall-mesh";

type MakeCrateKind = "in" | "out";

/**
 * A fibre crate: an open box with a darker rim and ice showing on top, and two fish on the ice of a crate in.
 * Built with its bottom at y = 0, so a stack is crates lifted by their height.
 */
export function makeCrate(kind: MakeCrateKind) {
  const group = new THREE.Group();
  const body = plain(CRATE_TONE[kind], 0.55);
  const rim = plain(kind === "in" ? 0x1f4f73 : 0x8a3a26, 0.5);
  group.add(
    mesh(new THREE.BoxGeometry(CRATE.width, CRATE.height * 0.85, CRATE.depth), body, 0, CRATE.height * 0.425, 0)
  );
  group.add(mesh(new THREE.BoxGeometry(CRATE.width + 0.012, 0.02, CRATE.depth + 0.012), rim, 0, CRATE.height * 0.9, 0));
  group.add(
    mesh(
      new THREE.BoxGeometry(CRATE.width * 0.86, 0.012, CRATE.depth * 0.82),
      plain(0xe8f2f4, 0.3),
      0,
      CRATE.height * 0.86,
      0
    )
  );
  const fish = plain(0x9aa7ad, 0.35);
  const addFish = (side: number) => {
    const otherMesh = mesh(
      new THREE.CapsuleGeometry(0.018, 0.12, 3, 8),
      fish,
      side * 0.05,
      CRATE.height * 0.9,
      side * 0.03
    );
    otherMesh.rotation.z = Math.PI / 2;
    group.add(otherMesh);
  };
  forEach(kind === "in" ? [-1, 1] : [], addFish);
  return group;
}

/** The slip table: a teak top on four legs, with the slip-board's ledger book at one corner. */
export function makeTable() {
  const group = new THREE.Group();
  const teak = plain(0x8a5a32, 0.6);
  group.add(mesh(new THREE.BoxGeometry(TABLE.width, 0.05, TABLE.depth), teak, 0, TABLE.y - 0.025, TABLE.z));
  const addTableLeg = ([screenX, size]: number[]) =>
    group.add(
      mesh(
        new THREE.BoxGeometry(0.05, TABLE.y - 0.05, 0.05),
        teak,
        (screenX * (TABLE.width - 0.12)) / 2,
        (TABLE.y - 0.05) / 2,
        TABLE.z + (size * (TABLE.depth - 0.12)) / 2
      )
    );
  forEach(
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    addTableLeg
  );
  group.add(mesh(new THREE.BoxGeometry(0.26, 0.04, 0.2), plain(0x2f5d4a, 0.8), -0.3, TABLE.y + 0.02, TABLE.z + 0.2));
  return group;
}

/** A slip of paper: a thin white card with a blue line where the balance is written. */
export function makeSlipCard(tint = 0xfbf6ea) {
  const group = new THREE.Group();
  group.add(mesh(new THREE.BoxGeometry(0.2, 0.006, 0.13), plain(tint, 0.9), 0, 0, 0));
  group.add(mesh(new THREE.BoxGeometry(0.14, 0.008, 0.01), plain(0x2f5d8a, 0.8), 0, 0.001, 0.02));
  return group;
}

/** The long low rack Mbah Sumi's boxes stand on. */
export function makeRack(max: number) {
  const group = new THREE.Group();
  const wood = plain(0x6b4226, 0.65);
  const length = boxX(max) * 2 + BOX.width + 0.3;
  group.add(mesh(new THREE.BoxGeometry(length, 0.05, BOX.depth + 0.16), wood, 0, RACK_TOP - 0.025, RACK_Z));
  const addSide = (side: number) =>
    group.add(
      mesh(
        new THREE.BoxGeometry(0.06, RACK_TOP - 0.05, BOX.depth),
        wood,
        (side * (length - 0.1)) / 2,
        (RACK_TOP - 0.05) / 2,
        RACK_Z
      )
    );
  forEach([-1, 0, 1], addSide);
  return group;
}

/** A pool of slip cards, hidden until a slip is filed into the box. */
export const makeCardPool = (count: number, tint: number) => {
  const createSlipCard = () => makeSlipCard(tint);
  return times(count, createSlipCard);
};
