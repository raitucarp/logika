import * as THREE from "three";
import { place } from "./sculpt-mirror-shelf";
import type { MuncarMats } from "./sculpt-muncar-mats";

interface PersonLook {
  shirt: THREE.Material;
  lower: THREE.Material;
  /** A kerudung (headscarf), a peci, or a fisherman's cap. */
  head: "scarf" | "peci" | "cap";
  seated?: boolean;
}

/** A small standing (or seated) person facing +z, feet at y = 0. */
export function person(mats: MuncarMats, look: PersonLook) {
  const g = new THREE.Group();
  const legH = look.seated ? 0.1 : 0.3;
  g.add(place(new THREE.CapsuleGeometry(0.055, legH, 4, 8), look.lower, 0, legH / 2 + 0.055, 0));
  const top = legH + 0.11;
  g.add(place(new THREE.CapsuleGeometry(0.07, 0.18, 4, 10), look.shirt, 0, top + 0.11, 0));
  g.add(place(new THREE.SphereGeometry(0.06, 14, 10), mats.skin, 0, top + 0.31, 0));
  const head = {
    scarf: () => place(new THREE.SphereGeometry(0.071, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.scarf, 0, top + 0.31, -0.01),
    peci: () => place(new THREE.CylinderGeometry(0.055, 0.06, 0.05, 14), mats.dark, 0, top + 0.37, 0),
    cap: () => place(new THREE.CylinderGeometry(0.064, 0.068, 0.035, 14), mats.steel, 0, top + 0.37, 0),
  }[look.head]();
  g.add(head);
  return g;
}

/** Wahyu the porter: blue shirt, white rubber boots, a crate of fish on his shoulder. */
export function makeWahyu(mats: MuncarMats) {
  const g = person(mats, { shirt: mats.shirtBlue, lower: mats.dark, head: "cap" });
  g.add(place(new THREE.CylinderGeometry(0.06, 0.06, 0.13, 10), mats.shirtWhite, 0, 0.065, 0));
  const crate = place(new THREE.BoxGeometry(0.24, 0.1, 0.18), mats.crateIn, 0.1, 0.7, 0);
  crate.rotation.z = -0.3;
  g.add(crate);
  return g;
}

/** Mbah Sumi on a low stool, in a brown batik kebaya and a cream kerudung, her ledger book on her lap. */
export function makeSumi(mats: MuncarMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.11, 0.11, 0.15, 14), mats.darkTeak, 0, 0.075, 0));
  const body = person(mats, { shirt: mats.batik, lower: mats.batik, head: "scarf", seated: true });
  body.position.y = 0.11;
  g.add(body, place(new THREE.BoxGeometry(0.13, 0.02, 0.1), mats.board, 0, 0.4, 0.08));
  return g;
}

/** Juragan Haris, the boat owner: a white shirt, dark trousers and a black peci, a slip in his hand. */
export function makeHaris(mats: MuncarMats) {
  const g = person(mats, { shirt: mats.shirtWhite, lower: mats.dark, head: "peci" });
  const slip = place(new THREE.BoxGeometry(0.1, 0.07, 0.006), mats.paper, 0.1, 0.46, 0.06);
  slip.rotation.z = 0.3;
  g.add(slip);
  return g;
}
