import * as THREE from "three";
import { place } from "./sculpt-mirror-shelf";
import type { MuncarMaterials } from "./sculpt-muncar-materials";

interface PersonLook {
  readonly shirt: THREE.Material;
  readonly lower: THREE.Material;
  /** A kerudung (headscarf), a peci, or a fisherman's cap. */
  readonly head: "scarf" | "peci" | "cap";
  readonly isSeated?: boolean;
}

/** A small standing (or seated) person facing +z, feet at y = 0. */
export function person(materials: MuncarMaterials, look: PersonLook) {
  const { isSeated, lower, shirt, head: lookHead } = look;
  const { skin, scarf, dark, steel } = materials;
  const group = new THREE.Group();
  const legHeight = isSeated ? 0.1 : 0.3;
  group.add(place(new THREE.CapsuleGeometry(0.055, legHeight, 4, 8), lower, 0, legHeight / 2 + 0.055, 0));
  const top = legHeight + 0.11;
  group.add(place(new THREE.CapsuleGeometry(0.07, 0.18, 4, 10), shirt, 0, top + 0.11, 0));
  group.add(place(new THREE.SphereGeometry(0.06, 14, 10), skin, 0, top + 0.31, 0));
  const head = {
    scarf: () =>
      place(new THREE.SphereGeometry(0.071, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), scarf, 0, top + 0.31, -0.01),
    peci: () => place(new THREE.CylinderGeometry(0.055, 0.06, 0.05, 14), dark, 0, top + 0.37, 0),
    cap: () => place(new THREE.CylinderGeometry(0.064, 0.068, 0.035, 14), steel, 0, top + 0.37, 0),
  }[lookHead]();
  group.add(head);
  return group;
}

/** Wahyu the porter: blue shirt, white rubber boots, a crate of fish on his shoulder. */
export function makeWahyu(materials: MuncarMaterials) {
  const { shirtBlue, dark, shirtWhite, crateIn } = materials;
  const group = person(materials, { shirt: shirtBlue, lower: dark, head: "cap" });
  group.add(place(new THREE.CylinderGeometry(0.06, 0.06, 0.13, 10), shirtWhite, 0, 0.065, 0));
  const crate = place(new THREE.BoxGeometry(0.24, 0.1, 0.18), crateIn, 0.1, 0.7, 0);
  crate.rotation.z = -0.3;
  group.add(crate);
  return group;
}

/** Mbah Sumi on a low stool, in a brown batik kebaya and a cream kerudung, her ledger book on her lap. */
export function makeSumi(materials: MuncarMaterials) {
  const { darkTeak, batik, board } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.11, 0.11, 0.15, 14), darkTeak, 0, 0.075, 0));
  const body = person(materials, { shirt: batik, lower: batik, head: "scarf", isSeated: true });
  body.position.y = 0.11;
  group.add(body, place(new THREE.BoxGeometry(0.13, 0.02, 0.1), board, 0, 0.4, 0.08));
  return group;
}

/** Juragan Haris, the boat owner: a white shirt, dark trousers and a black peci, a slip in his hand. */
export function makeHaris(materials: MuncarMaterials) {
  const { shirtWhite, dark, paper } = materials;
  const group = person(materials, { shirt: shirtWhite, lower: dark, head: "peci" });
  const slip = place(new THREE.BoxGeometry(0.1, 0.07, 0.006), paper, 0.1, 0.46, 0.06);
  slip.rotation.z = 0.3;
  group.add(slip);
  return group;
}
