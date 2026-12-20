import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import type { TerraceMaterials } from "./sculpt-terrace-materials";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

type StupaOnBlock = ReturnType<typeof stupaOnBlock>;

/** Height of a small stupa's bell top above its base; ribbons attach here. */
export const STUPA_TOP = 0.3;

/** A small andesite stupa: square foot, lotus cushion, bell, harmika and a gilded finial. */
export function makeStupa(materials: TerraceMaterials, material: THREE.Material = materials.andesite) {
  const { darkAndesite, gold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.24, 0.06, 0.24), darkAndesite, 0, 0.03, 0));
  group.add(place(new THREE.CylinderGeometry(0.115, 0.125, 0.05, 20), material, 0, 0.085, 0));
  const bell = place(new THREE.SphereGeometry(0.11, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), material, 0, 0.11, 0);
  bell.scale.set(1, 1.25, 1);
  group.add(bell, place(new THREE.BoxGeometry(0.06, 0.04, 0.06), darkAndesite, 0, 0.255, 0));
  group.add(place(new THREE.ConeGeometry(0.025, 0.09, 10), gold, 0, 0.32, 0));
  return group;
}

/** A terrace block of andesite with a strip of moss on its front lip. */
export function makeBlock(materials: TerraceMaterials, width: number, height: number, depth: number) {
  const { andesite, moss } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(width, height, depth), andesite, 0, height / 2, 0));
  group.add(place(new THREE.BoxGeometry(width, 0.02, 0.05), moss, 0, height + 0.008, depth / 2 - 0.025));
  return group;
}

/** A stupa standing on a block; returns both and the point where ribbons attach. */
export function stupaOnBlock(materials: TerraceMaterials, x: number, z: number, height: number, size = 0.32) {
  const block = makeBlock(materials, size, height, size);
  block.position.set(x, 0, z);
  const stupa = makeStupa(materials);
  stupa.position.set(x, height, z);
  return { parts: [block, stupa], top: new THREE.Vector3(x, height + STUPA_TOP, z) };
}

/** Small stepping stones between two block tops (from lower to higher). */
export function stairBetween(materials: TerraceMaterials, from: THREE.Vector3, to: THREE.Vector3, count = 4) {
  const createStep = (index: number) => {
    const progress = (index + 0.5) / count;
    const vector = from.clone().lerp(to, progress);
    const step = place(
      new THREE.BoxGeometry(0.1, 0.035, 0.12),
      materials.darkAndesite,
      vector.x,
      from.y + (to.y - from.y) * ((index + 1) / count),
      vector.z
    );
    step.lookAt(to.x, step.position.y, to.z);
    return step;
  };
  return times(count, createStep);
}

/** Step 1 · reflexive: three stupas on a slab, each wearing a golden ring that leaves and returns to it. */
export function makeRingedStones(materials: TerraceMaterials) {
  const { darkAndesite, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.25, 0.06, 0.5), darkAndesite, 0, 0.03, 0));
  const placeRingedStupa = (x: number, index: number) => {
    const otherGroup = makeStupa(materials);
    otherGroup.position.set(x, 0.06, 0);
    const top = new THREE.Vector3(x, 0.06 + STUPA_TOP, 0);
    group.add(otherGroup, loopRibbon(top, new THREE.Vector3(index - 1, 0, 0.8), ribbonGold, 0.17));
  };
  forEach([-0.4, 0, 0.4], placeRingedStupa);
  return group;
}

/** Step 2 · transitive: three stupas climbing a stair; a → b → c, plus the golden shortcut a → c. */
export function makeChainStairs(materials: TerraceMaterials) {
  const { darkAndesite, ribbonTeal, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.3, 0.05, 0.5), darkAndesite, 0, 0.025, 0));
  const createSpot = ([x, height]: number[]) => stupaOnBlock(materials, x, 0, height);
  const spots = map(
    [
      [-0.42, 0.08],
      [0, 0.26],
      [0.42, 0.44],
    ],
    createSpot
  );
  const addSpot = ({ parts }: StupaOnBlock) => group.add(...parts);
  forEach(spots, addSpot);
  const blockTop = (index: number) => new THREE.Vector3(spots[index].top.x, spots[index].top.y - STUPA_TOP, 0.21);
  group.add(...stairBetween(materials, blockTop(0), blockTop(1)), ...stairBetween(materials, blockTop(1), blockTop(2)));
  group.add(
    arcRibbon(spots[0].top, spots[1].top, ribbonTeal, 0.14, 0.05),
    arcRibbon(spots[1].top, spots[2].top, ribbonTeal, 0.14, 0.05),
    arcRibbon(spots[0].top, spots[2].top, ribbonGold, 0.42, -0.06)
  );
  return group;
}
