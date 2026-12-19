import * as THREE from "three";
import { forEach, map } from "lodash-es";
import type { BadgeMats } from "./sculpt-badge-mats";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

/** Height of a warung's roof peak above its base; ribbons start here. */
export const ROOF_PEAK = 0.78;

/** A small warung: teak counter, four bamboo poles and a woven-cloth pyramid awning. */
export function makeWarung(mats: BadgeMats, roof: THREE.Material) {
  const { teak, darkTeak, rattan, gold, ribbonGold, clay } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.42, 0.24, 0.3), teak, 0, 0.12, 0));
  group.add(place(new THREE.BoxGeometry(0.46, 0.03, 0.34), darkTeak, 0, 0.255, 0));
  const poleGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.56, 8);
  group.add(...map([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([sx, sz]) => place(poleGeo, rattan, sx * 0.2, 0.28, sz * 0.14)));
  const awning = place(new THREE.ConeGeometry(0.36, 0.24, 4, 1, true), roof, 0, ROOF_PEAK - 0.12, 0);
  awning.rotation.y = Math.PI / 4;
  awning.scale.set(1, 1, 0.8);
  group.add(awning, place(new THREE.SphereGeometry(0.03, 12, 10), gold, 0, ROOF_PEAK + 0.01, 0));
  const goodsGeo = new THREE.SphereGeometry(0.045, 12, 10);
  group.add(...map([-0.12, 0, 0.12], (x, i) => place(goodsGeo, i === 1 ? ribbonGold : clay, x, 0.3, 0.04)));
  return group;
}

/** A teak pallet the pieces of one step stand on. */
function makePallet(mats: BadgeMats, w: number, d: number) {
  return place(new THREE.BoxGeometry(w, 0.05, d), mats.darkTeak, 0, 0.025, 0);
}

/** Step 1 · reflexive vs. irreflexive: a warung whose ribbon loops back to itself beside one with no loop. */
export function makeLoopStalls(mats: BadgeMats) {
  const { clothTeal, clothCoral, ribbonTeal } = mats;
  const group = new THREE.Group();
  group.add(makePallet(mats, 1.25, 0.55));
  const looped = makeWarung(mats, clothTeal);
  looped.position.set(-0.32, 0.05, 0);
  const plain = makeWarung(mats, clothCoral);
  plain.position.set(0.32, 0.05, 0);
  const peak = new THREE.Vector3(-0.32, 0.05 + ROOF_PEAK, 0);
  group.add(looped, plain, loopRibbon(peak, new THREE.Vector3(-0.4, 0, 0.6), ribbonTeal, 0.3));
  return group;
}

/** Step 2 · symmetric: two warung joined by a ribbon each way, ⟨x, y⟩ and ⟨y, x⟩. */
export function makeTwoWayBridge(mats: BadgeMats) {
  const { clothIndigo, clothTeal, ribbonCoral, ribbonTeal } = mats;
  const group = new THREE.Group();
  group.add(makePallet(mats, 1.35, 0.5));
  const ends = [-0.45, 0.45];
  forEach(ends, (x, i) => {
    const w = makeWarung(mats, i === 0 ? clothIndigo : clothTeal);
    w.position.set(x, 0.05, 0);
    group.add(w);
  });
  const a = new THREE.Vector3(ends[0], 0.05 + ROOF_PEAK, 0);
  const b = new THREE.Vector3(ends[1], 0.05 + ROOF_PEAK, 0);
  group.add(arcRibbon(a, b, ribbonCoral, 0.34, 0.12), arcRibbon(b, a, ribbonTeal, 0.34, 0.12));
  return group;
}
