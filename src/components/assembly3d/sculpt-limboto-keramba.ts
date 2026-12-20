import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-materials";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import { gable } from "./sculpt-limboto-house";
import { lift, UNIT_HEIGHT, type LimbotoMaterials } from "./sculpt-limboto-materials";
import type { Fraction } from "@/components/formats/labs/cut-fraction";

/** Cage side of the keramba. */
const CAGE_SIDE = 0.34;

/**
 * Step 5 · Arfan's keramba with a bamboo gauge for adding: a 2 × 2 frame of cages on blue drums at the dry-season
 * level, nets hanging below, a guard hut, and on its corner a bamboo pole marked from tanda nol: a teal stretch up
 * to 1/2 and a gold stretch of 1/3 above it, ending at 5/6. Every mark under 5/6 is a sum p + q of a mark p under
 * 1/2 and a mark q under 1/3. Origin on the lake bed under the keramba's centre.
 */
export function makeKeramba(materials: LimbotoMaterials) {
  const { bamboo, drum, net, plank, zinc } = materials;
  const group = new THREE.Group();
  const y = lift(0);
  const placeCageRails = (railOffset: number) => {
    group.add(
      place(new THREE.BoxGeometry(2 * CAGE_SIDE + 0.04, 0.03, 0.04), bamboo, 0, y + 0.02, railOffset * CAGE_SIDE)
    );
    group.add(
      place(new THREE.BoxGeometry(0.04, 0.03, 2 * CAGE_SIDE + 0.04), bamboo, railOffset * CAGE_SIDE, y + 0.02, 0)
    );
  };
  forEach([-1, 0, 1], placeCageRails);
  const createDrum = ([x, z]:
    readonly [number, number] | readonly [0.34, number] | readonly [number, 0.34] | readonly [0.34, 0.34]) => {
    const mesh = place(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 12), drum, x, y - 0.01, z);
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  const drums = map(
    [
      [-CAGE_SIDE, -CAGE_SIDE],
      [CAGE_SIDE, -CAGE_SIDE],
      [-CAGE_SIDE, CAGE_SIDE],
      [CAGE_SIDE, CAGE_SIDE],
    ] as const,
    createDrum
  );
  const createNet = (column: number) => {
    const hangCageNet = (row: number) =>
      place(
        new THREE.BoxGeometry(CAGE_SIDE - 0.05, 0.3, CAGE_SIDE - 0.05),
        net,
        column * CAGE_SIDE,
        y - 0.15,
        row * CAGE_SIDE
      );
    return map([-0.5, 0.5], hangCageNet);
  };
  const nets = flatMap([-0.5, 0.5], createNet);
  const hut = place(new THREE.BoxGeometry(0.24, 0.2, 0.2), plank, -CAGE_SIDE + 0.04, y + 0.13, -CAGE_SIDE + 0.04);
  const roof = gable(0.3, 0.26, 0.13, zinc);
  roof.position.set(-CAGE_SIDE + 0.04, y + 0.23, -CAGE_SIDE + 0.04);
  group.add(...drums, ...nets, hut, roof, ...sumPole(materials, CAGE_SIDE, y));
  return group;
}

/** The adding pole on the keramba's front-right corner: 1/2 in teal, 1/3 more in gold, and plates (5/6 set further out, clear of 1/3). */
function sumPole(materials: LimbotoMaterials, at: number, y: number) {
  const { bamboo, wet, ribbonAmber, ink } = materials;
  const half = 0.5 * UNIT_HEIGHT;
  const third = UNIT_HEIGHT / 3;
  const pole = place(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 10), bamboo, at, y + 0.31, at);
  const firstMesh = place(new THREE.CylinderGeometry(0.03, 0.03, half, 10), wet, at, y + half / 2, at);
  const secondMesh = place(
    new THREE.CylinderGeometry(0.03, 0.03, third, 10),
    ribbonAmber,
    at,
    y + half + third / 2,
    at
  );
  const placeIndex = (index: number) =>
    place(new THREE.BoxGeometry(0.07, 0.008, 0.008), ink, at + 0.05, y + (index * UNIT_HEIGHT) / 6, at);
  const ticks = map(range(0, 7), placeIndex);
  const createPlate = ([fraction, plateHeight, foreground, deltaX]:
    | readonly [Fraction, number, "#1f7f78", 0.2]
    | readonly [Fraction, number, "#8a5a10", 0.2]
    | readonly [Fraction, number, "#2b2118", 0.45]) => {
    const plate = card(fractionText(fraction), "#fbf3e2", foreground, 0.22, 0.14);
    plate.position.set(at + deltaX, y + plateHeight, at + 0.01);
    return plate;
  };
  const plates = map(
    [
      [fraction(1, 2), half / 2, "#1f7f78", 0.2],
      [fraction(1, 3), half + third / 2, "#8a5a10", 0.2],
      [fraction(5, 6), half + third, "#2b2118", 0.45],
    ] as const,
    createPlate
  );
  return [pole, firstMesh, secondMesh, ...ticks, ...plates];
}
