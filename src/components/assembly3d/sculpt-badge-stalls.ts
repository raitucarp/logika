import * as THREE from "three";
import { forEach, map } from "lodash-es";
import type { BadgeMaterials } from "./sculpt-badge-materials";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

type Index = 0 | 1 | 2;

/** Height of a warung's roof peak above its base; ribbons start here. */
export const ROOF_PEAK = 0.78;

/** A small warung: teak counter, four bamboo poles and a woven-cloth pyramid awning. */
export function makeWarung(materials: BadgeMaterials, roof: THREE.Material) {
  const { teak, darkTeak, rattan, gold, ribbonGold, clay } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.42, 0.24, 0.3), teak, 0, 0.12, 0));
  group.add(place(new THREE.BoxGeometry(0.46, 0.03, 0.34), darkTeak, 0, 0.255, 0));
  const poleGeometry = new THREE.CylinderGeometry(0.016, 0.018, 0.56, 8);
  const placeAwningPole = ([screenX, size]: number[]) => place(poleGeometry, rattan, screenX * 0.2, 0.28, size * 0.14);
  group.add(
    ...map(
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ],
      placeAwningPole
    )
  );
  const awning = place(new THREE.ConeGeometry(0.36, 0.24, 4, 1, true), roof, 0, ROOF_PEAK - 0.12, 0);
  awning.rotation.y = Math.PI / 4;
  awning.scale.set(1, 1, 0.8);
  group.add(awning, place(new THREE.SphereGeometry(0.03, 12, 10), gold, 0, ROOF_PEAK + 0.01, 0));
  const goodsGeometry = new THREE.SphereGeometry(0.045, 12, 10);
  const placeCounterGoods = (x: number, index: Index) =>
    place(goodsGeometry, index === 1 ? ribbonGold : clay, x, 0.3, 0.04);
  group.add(...map([-0.12, 0, 0.12], placeCounterGoods));
  return group;
}

/** A teak pallet the pieces of one step stand on. */
function makePallet(materials: BadgeMaterials, width: number, depth: number) {
  return place(new THREE.BoxGeometry(width, 0.05, depth), materials.darkTeak, 0, 0.025, 0);
}

/** Step 1 · reflexive vs. irreflexive: a warung whose ribbon loops back to itself beside one with no loop. */
export function makeLoopStalls(materials: BadgeMaterials) {
  const { clothTeal, clothCoral, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(makePallet(materials, 1.25, 0.55));
  const looped = makeWarung(materials, clothTeal);
  looped.position.set(-0.32, 0.05, 0);
  const plain = makeWarung(materials, clothCoral);
  plain.position.set(0.32, 0.05, 0);
  const peak = new THREE.Vector3(-0.32, 0.05 + ROOF_PEAK, 0);
  group.add(looped, plain, loopRibbon(peak, new THREE.Vector3(-0.4, 0, 0.6), ribbonTeal, 0.3));
  return group;
}

/** Step 2 · symmetric: two warung joined by a ribbon each way, ⟨x, y⟩ and ⟨y, x⟩. */
export function makeTwoWayBridge(materials: BadgeMaterials) {
  const { clothIndigo, clothTeal, ribbonCoral, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(makePallet(materials, 1.35, 0.5));
  const ends = [-0.45, 0.45];
  const placeWarungAtEnd = (x: number, index: number) => {
    const otherGroup = makeWarung(materials, index === 0 ? clothIndigo : clothTeal);
    otherGroup.position.set(x, 0.05, 0);
    group.add(otherGroup);
  };
  forEach(ends, placeWarungAtEnd);
  const firstVector = new THREE.Vector3(ends[0], 0.05 + ROOF_PEAK, 0);
  const secondVector = new THREE.Vector3(ends[1], 0.05 + ROOF_PEAK, 0);
  group.add(
    arcRibbon(firstVector, secondVector, ribbonCoral, 0.34, 0.12),
    arcRibbon(secondVector, firstVector, ribbonTeal, 0.34, 0.12)
  );
  return group;
}
