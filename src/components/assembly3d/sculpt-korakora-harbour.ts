import * as THREE from "three";
import { forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { PIER_X, SHORE_X, berthsOf, numberPlate, type KorakoraMaterials } from "./sculpt-korakora-materials";
import { writeNumber } from "./sculpt-korakora-example";

interface BuildFingerPierInput {
  berth: number;
  z: number;
}

export type Side = "ternate" | "tidore";
/** Ternate lies on the left (−x), Tidore on the right (+x). */
export const sign = (side: Side) => (side === "ternate" ? -1 : 1);

/** Land top above the floor, its outer edge, and its depth from back to front. */
export const LAND_TOP = 0.18;
const LAND_OUT = 2.45;
const LAND_BACK = -2.15;
const LAND_FRONT = 1.75;

/** The strait itself: a sea bed under both islands and the blue water between their shores. */
export function buildStraitBase(root: THREE.Group, materials: KorakoraMaterials, floorY: number) {
  const { darkTeak, sand, sea } = materials;
  const width = LAND_OUT * 2 + 0.2;
  const depth = LAND_FRONT - LAND_BACK + 0.2;
  const midZ = (LAND_FRONT + LAND_BACK) / 2;
  root.add(place(new THREE.BoxGeometry(width, 0.2, depth), darkTeak, 0, floorY - 0.1, midZ));
  root.add(place(new THREE.BoxGeometry(SHORE_X * 2, 0.02, depth - 0.2), sand, 0, floorY + 0.01, midZ));
  const water = place(new THREE.BoxGeometry(SHORE_X * 2, 0.06, depth - 0.2), sea, 0, floorY + 0.05, midZ);
  water.castShadow = false;
  root.add(water);
}

/** A volcano cone with a darker summit, standing on the land. */
function volcano(materials: KorakoraMaterials, radius: number, height: number) {
  const { volcano: volcanoMaterial, rock } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.ConeGeometry(radius, height, 28), volcanoMaterial, 0, height / 2, 0));
  group.add(place(new THREE.ConeGeometry(radius * 0.28, height * 0.28, 20), rock, 0, height * 0.86, 0));
  return group;
}

/** A coconut palm: a leaning trunk and a crown of drooping leaves. */
function palm(materials: KorakoraMaterials, lean: number) {
  const { teak, grass } = materials;
  const group = new THREE.Group();
  const trunk = place(new THREE.CylinderGeometry(0.018, 0.026, 0.5, 8), teak, 0, 0.25, 0);
  trunk.rotation.z = lean;
  group.add(trunk);
  const placePalmLeaf = (leafIndex: number) => {
    const leaf = place(new THREE.BoxGeometry(0.22, 0.01, 0.05), grass, 0, 0, 0);
    leaf.position.set(-Math.sin(lean) * 0.5, 0.5, 0);
    leaf.rotation.set(0, (leafIndex * Math.PI * 2) / 5, -0.35);
    group.add(leaf);
  };
  forEach([0, 1, 2, 3, 4], placePalmLeaf);
  return group;
}

/**
 * One harbour (step 1 Ternate, step 2 Tidore): the island's shore with palms and its volcano behind (Gamalama on
 * Ternate, Kiematubu on Tidore), and a row of finger piers into the strait, each with a numbered sign: Ternate's
 * berths 1 … 6, Tidore's berths −2 … 3.
 */
export function makeHarbour(materials: KorakoraMaterials, side: Side, floorY: number) {
  const { sand, grass, teak, darkTeak } = materials;
  const direction = sign(side);
  const group = new THREE.Group();
  const landWidth = LAND_OUT - SHORE_X;
  const landX = direction * (SHORE_X + landWidth / 2);
  const midZ = (LAND_FRONT + LAND_BACK) / 2;
  group.add(
    place(new THREE.BoxGeometry(landWidth, LAND_TOP, LAND_FRONT - LAND_BACK), sand, landX, floorY + LAND_TOP / 2, midZ)
  );
  group.add(
    place(
      new THREE.BoxGeometry(landWidth - 0.35, 0.02, LAND_FRONT - LAND_BACK - 0.2),
      grass,
      landX + direction * 0.17,
      floorY + LAND_TOP + 0.01,
      midZ
    )
  );

  const peak = side === "ternate" ? volcano(materials, 0.5, 1.0) : volcano(materials, 0.46, 1.15);
  peak.position.set(direction * 2.0, floorY + LAND_TOP, -1.62);
  group.add(peak);
  const plantHarborPalm = (z: number, index: number) => {
    const otherGroup = palm(materials, direction * (0.15 + index * 0.05));
    otherGroup.position.set(direction * (2.05 + (index % 2) * 0.2), floorY + LAND_TOP, z);
    group.add(otherGroup);
  };
  forEach([0.35, 0.95, 1.45], plantHarborPalm);

  const deckY = floorY + 0.13;
  const pierLength = SHORE_X - PIER_X + 0.12;
  const buildFingerPier = ({ berth, z }: BuildFingerPierInput) => {
    group.add(
      place(new THREE.BoxGeometry(pierLength, 0.03, 0.11), teak, direction * (PIER_X + pierLength / 2), deckY, z)
    );
    const addSide = (side: number) =>
      group.add(
        place(
          new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8),
          darkTeak,
          direction * PIER_X,
          deckY - 0.05,
          z + side * 0.05
        )
      );
    forEach([-1, 1], addSide);
    const plate = numberPlate(writeNumber(berth));
    plate.position.set(direction * (SHORE_X + 0.16), floorY + LAND_TOP + 0.14, z);
    group.add(plate);
    group.add(
      place(
        new THREE.CylinderGeometry(0.01, 0.01, 0.1, 6),
        darkTeak,
        direction * (SHORE_X + 0.16),
        floorY + LAND_TOP + 0.04,
        z - 0.005
      )
    );
  };
  forEach(berthsOf(side), buildFingerPier);
  return group;
}
