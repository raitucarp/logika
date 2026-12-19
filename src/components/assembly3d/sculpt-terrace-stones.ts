import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import type { TerraceMats } from "./sculpt-terrace-mats";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

/** Height of a small stupa's bell top above its base; ribbons attach here. */
export const STUPA_TOP = 0.3;

/** A small andesite stupa: square foot, lotus cushion, bell, harmika and a gilded finial. */
export function makeStupa(mats: TerraceMats, mat: THREE.Material = mats.andesite) {
  const { darkAndesite, gold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.24, 0.06, 0.24), darkAndesite, 0, 0.03, 0));
  group.add(place(new THREE.CylinderGeometry(0.115, 0.125, 0.05, 20), mat, 0, 0.085, 0));
  const bell = place(new THREE.SphereGeometry(0.11, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mat, 0, 0.11, 0);
  bell.scale.set(1, 1.25, 1);
  group.add(bell, place(new THREE.BoxGeometry(0.06, 0.04, 0.06), darkAndesite, 0, 0.255, 0));
  group.add(place(new THREE.ConeGeometry(0.025, 0.09, 10), gold, 0, 0.32, 0));
  return group;
}

/** A terrace block of andesite with a strip of moss on its front lip. */
export function makeBlock(mats: TerraceMats, w: number, h: number, d: number) {
  const { andesite, moss } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(w, h, d), andesite, 0, h / 2, 0));
  group.add(place(new THREE.BoxGeometry(w, 0.02, 0.05), moss, 0, h + 0.008, d / 2 - 0.025));
  return group;
}

/** A stupa standing on a block; returns both and the point where ribbons attach. */
export function stupaOnBlock(mats: TerraceMats, x: number, z: number, h: number, size = 0.32) {
  const block = makeBlock(mats, size, h, size);
  block.position.set(x, 0, z);
  const stupa = makeStupa(mats);
  stupa.position.set(x, h, z);
  return { parts: [block, stupa], top: new THREE.Vector3(x, h + STUPA_TOP, z) };
}

/** Small stepping stones between two block tops (from lower to higher). */
export function stairBetween(mats: TerraceMats, from: THREE.Vector3, to: THREE.Vector3, count = 4) {
  return times(count, (k) => {
    const t = (k + 0.5) / count;
    const p = from.clone().lerp(to, t);
    const step = place(new THREE.BoxGeometry(0.1, 0.035, 0.12), mats.darkAndesite, p.x, from.y + (to.y - from.y) * ((k + 1) / count), p.z);
    step.lookAt(to.x, step.position.y, to.z);
    return step;
  });
}

/** Step 1 · reflexive: three stupas on a slab, each wearing a golden ring that leaves and returns to it. */
export function makeRingedStones(mats: TerraceMats) {
  const { darkAndesite, ribbonGold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.25, 0.06, 0.5), darkAndesite, 0, 0.03, 0));
  forEach([-0.4, 0, 0.4], (x, i) => {
    const s = makeStupa(mats);
    s.position.set(x, 0.06, 0);
    const top = new THREE.Vector3(x, 0.06 + STUPA_TOP, 0);
    group.add(s, loopRibbon(top, new THREE.Vector3(i - 1, 0, 0.8), ribbonGold, 0.17));
  });
  return group;
}

/** Step 2 · transitive: three stupas climbing a stair; a → b → c, plus the golden shortcut a → c. */
export function makeChainStairs(mats: TerraceMats) {
  const { darkAndesite, ribbonTeal, ribbonGold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(1.3, 0.05, 0.5), darkAndesite, 0, 0.025, 0));
  const spots = map([[-0.42, 0.08], [0, 0.26], [0.42, 0.44]], ([x, h]) => stupaOnBlock(mats, x, 0, h));
  forEach(spots, ({ parts }) => group.add(...parts));
  const blockTop = (i: number) => new THREE.Vector3(spots[i].top.x, spots[i].top.y - STUPA_TOP, 0.21);
  group.add(...stairBetween(mats, blockTop(0), blockTop(1)), ...stairBetween(mats, blockTop(1), blockTop(2)));
  group.add(
    arcRibbon(spots[0].top, spots[1].top, ribbonTeal, 0.14, 0.05),
    arcRibbon(spots[1].top, spots[2].top, ribbonTeal, 0.14, 0.05),
    arcRibbon(spots[0].top, spots[2].top, ribbonGold, 0.42, -0.06)
  );
  return group;
}
