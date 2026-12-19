import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-mats";
import { wideCard } from "./sculpt-wide-card";
import { teaMat, type KerinciMats } from "./sculpt-kerinci-mats";
import { LIGHT, STRONG, THIRD, TURNED, WHOLE, productOf, sumOf, writeClass, writePair, writeValue, type KerinciPair } from "./sculpt-kerinci-example";

const R = 0.075;
const H = 0.2;
export const GLASS_GAP = 0.28;

/** A tea glass on a saucer, its tea the colour of blend p, with a card in front naming the pair (tagW wide). Origin at its foot. */
export function teaGlass(mats: KerinciMats, p: KerinciPair, tag = writePair(p), tagW = 0.26) {
  const { china, glass } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(R * 1.45, R * 1.25, 0.015, 24), china, 0, 0.008, 0));
  group.add(place(new THREE.CylinderGeometry(R * 0.9, R * 0.8, H * 0.72, 24), teaMat(p), 0, 0.015 + H * 0.36, 0));
  group.add(place(new THREE.CylinderGeometry(R, R * 0.86, H, 24, 1, true), glass, 0, 0.015 + H / 2, 0));
  const tagCard = wideCard(tag, "#f6ecd2", "#3b2414", tagW, 0.14);
  tagCard.position.set(0, 0.075, R * 1.6);
  tagCard.rotation.x = -0.5;
  group.add(tagCard);
  return group;
}

/** A low teak rack along x with one glass per member and the class's name card at its left end. */
function classRack(mats: KerinciMats, members: KerinciPair[], name: string) {
  const { teak, darkTeak } = mats;
  const group = new THREE.Group();
  const len = members.length * GLASS_GAP + 0.12;
  group.add(place(new THREE.BoxGeometry(len, 0.03, 0.36), teak, 0, 0.015, 0));
  forEach([-1, 1], (side) => group.add(place(new THREE.BoxGeometry(len, 0.04, 0.02), darkTeak, 0, 0.02, side * 0.18)));
  forEach(members, (p, i) => {
    const glass = teaGlass(mats, p);
    glass.position.set((i - (members.length - 1) / 2) * GLASS_GAP, 0.02, -0.04);
    group.add(glass);
  });
  const nameCard = card(name, "#5e3a20", "#fbe9c4", 0.22, 0.14);
  nameCard.position.set(-len / 2 - 0.06, 0.115, 0);
  nameCard.rotation.y = 0.5;
  group.add(nameCard, place(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 6), darkTeak, -len / 2 - 0.06, 0.04, -0.01));
  return group;
}

/** Steps 3 and 4 · the rack of one class: [3, 2] with ⟨3, 2⟩, ⟨6, 4⟩, ⟨9, 6⟩, or [1, 2] with its three twins. */
export const makeClassRack = (mats: KerinciMats, members: KerinciPair[]) => classRack(mats, members, writeValue(members[0]));

/**
 * Step 5 · the clay kettle of the double tea [1, 2] + [1, 3] = [5, 6], its tag on its belly, and beside it a
 * small cup of the product [3, 2] × [2, 3] = [6, 6] = 1.
 */
export function makeKettle(mats: KerinciMats) {
  const { pot, gold } = mats;
  const group = new THREE.Group();
  const sum = sumOf(LIGHT, THIRD);
  const product = productOf(STRONG, TURNED);
  const body = place(new THREE.SphereGeometry(0.17, 24, 16), pot, 0, 0.15, 0);
  body.scale.set(1, 0.8, 1);
  const spout = place(new THREE.CylinderGeometry(0.018, 0.03, 0.18, 10), pot, 0.19, 0.2, 0);
  spout.rotation.z = -0.9;
  const handle = place(new THREE.TorusGeometry(0.08, 0.016, 8, 20, Math.PI), pot, -0.17, 0.17, 0);
  handle.rotation.z = Math.PI / 2;
  group.add(body, spout, handle, place(new THREE.CylinderGeometry(0.07, 0.09, 0.03, 18), pot, 0, 0.29, 0), place(new THREE.SphereGeometry(0.025, 10, 8), gold, 0, 0.32, 0));
  const tag = wideCard(`${writeClass(sum)} = ${writeValue(sum)}`, "#f6ecd2", "#3b2414", 0.48, 0.15);
  tag.position.set(0, 0.17, 0.18);
  const cup = teaGlass(mats, product, `${writeClass(product)} = ${writeValue(product)}`, 0.42);
  cup.position.set(0.05, 0, 0.36);
  group.add(tag, cup);
  return group;
}

/** Step 6 · a plank of the integers poured as blends: i_ℚ = [i, 1], one measure of water to i of leaves. */
export function makeWholePlank(mats: KerinciMats) {
  const group = new THREE.Group();
  const len = WHOLE.length * GLASS_GAP + 0.1;
  group.add(place(new THREE.BoxGeometry(len, 0.03, 0.26), mats.darkTeak, 0, 0.015, 0));
  group.add(...map(WHOLE, (i, k) => {
    const glass = teaGlass(mats, { a: i, b: 1 }, writeClass({ a: i, b: 1 }));
    glass.position.set((k - (WHOLE.length - 1) / 2) * GLASS_GAP, 0.03, -0.03);
    return glass;
  }));
  return group;
}
