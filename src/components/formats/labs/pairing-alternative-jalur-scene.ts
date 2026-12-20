import * as THREE from "three";
import { map, range } from "lodash-es";
import { mesh } from "./pairing-cabinet-props";
import { makeTag, type PairingTag } from "./pairing-cabinet-tag";
import {
  BEAM,
  GAP,
  addRiver,
  clanMaterials,
  makeHull,
  makeRower,
  seatX,
  standard,
  type RowerMeshes,
} from "./pairing-alternative-jalur-props";

export interface SeatRig extends RowerMeshes {
  readonly seat: number;
  readonly hit: THREE.Mesh;
  readonly tag: PairingTag;
  /** A coral ring on a seat nobody is sent to (under j). */
  readonly hole: THREE.Mesh;
  /** What the seat shows now, so it is repainted only on change. */
  signature: string;
  /** Eased standing 0 (seated) → 1 (standing). */
  standing: number;
}

export interface Figure {
  readonly group: THREE.Group;
  readonly arm: THREE.Group;
}

export interface JalurRig {
  readonly boat: THREE.Group;
  readonly seats: SeatRig[];
  /** The floating tag over the called seat. */
  readonly call: PairingTag;
  callSignature: string;
  readonly sari: Figure;
  readonly ujang: Figure;
  /** Until when Sari keeps beating fast after a call, and the last call seen. */
  beatUntil: number;
  lastCall: number;
}

/** A standing figure with one swinging arm (Sari with her drumstick, Ujang dancing at the bow). */
function makeFigure(shirt: number, hair: number) {
  const group = new THREE.Group();
  group.add(mesh(new THREE.BoxGeometry(0.1, 0.18, 0.06), standard(0x2b2b33), 0, 0.09, 0));
  group.add(mesh(new THREE.BoxGeometry(0.13, 0.18, 0.08), standard(shirt, 0.6), 0, 0.27, 0));
  group.add(mesh(new THREE.SphereGeometry(0.055, 14, 10), standard(0xb5835a), 0, 0.41, 0));
  group.add(
    mesh(new THREE.SphereGeometry(0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), standard(hair), 0, 0.42, -0.005)
  );
  const arm = new THREE.Group();
  arm.position.set(0.08, 0.34, 0);
  arm.add(mesh(new THREE.BoxGeometry(0.03, 0.16, 0.03), standard(0xb5835a), 0, -0.08, 0));
  group.add(arm);
  return { group, arm };
}

/** Builds the jalur with `seats` numbered thwarts, a rower on each, Sari's drum at the stern and Ujang at the bow. */
export function buildJalurScene(scene: THREE.Scene, root: THREE.Group, seats: number): JalurRig {
  addRiver(scene, root);
  const length = (seats + 3) * GAP;
  const boat = new THREE.Group();
  boat.add(makeHull(length));
  root.add(boat);
  const materials = clanMaterials();
  const thwart = standard(0x8a5a33, 0.7);
  const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
  const coral = new THREE.MeshStandardMaterial({
    color: 0xf06449,
    emissive: 0x7a2412,
    emissiveIntensity: 0.4,
    roughness: 0.5,
  });
  const createRig = (seat: number) => {
    const x = seatX(seats, seat);
    boat.add(mesh(new THREE.BoxGeometry(0.06, 0.02, BEAM - 0.06), thwart, x, 0.03, 0));
    const rower = makeRower(materials, seat % 2 === 0 ? 1 : -1);
    rower.group.position.set(x, -0.08, 0);
    const hit = mesh(new THREE.BoxGeometry(GAP * 0.9, 0.55, BEAM), hitMaterial, x, 0.22, 0);
    hit.userData.key = seat;
    const tag = makeTag("#f6dd96", "#3b2414", 0.2);
    tag.paint(String(seat));
    tag.sprite.position.set(x, 0.07, BEAM / 2 + 0.1);
    const hole = mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 20), coral, x, 0.05, 0);
    hole.rotation.x = Math.PI / 2;
    hole.visible = false;
    boat.add(rower.group, hit, tag.sprite, hole);
    return { ...rower, seat, hit, tag, hole, signature: "", standing: 0 };
  };

  const rigs = map(range(1, seats + 1), createRig);

  const drum = new THREE.Group();
  drum.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16), standard(0x8a2f2f, 0.5), 0, 0.07, 0));
  drum.add(mesh(new THREE.CylinderGeometry(0.081, 0.081, 0.01, 16), standard(0xf1e3c4, 0.8), 0, 0.145, 0));
  drum.position.set(seatX(seats, seats) + GAP * 0.9, 0.02, 0);
  const sari = makeFigure(0x1f8f8a, 0x1d1a18);
  sari.group.position.set(seatX(seats, seats) + GAP * 1.6, 0.02, 0);
  sari.group.rotation.y = -Math.PI / 2;
  const ujang = makeFigure(0xe6be5c, 0x1d1a18);
  ujang.group.position.set(seatX(seats, 1) - GAP * 1.1, 0.02, 0);
  ujang.group.rotation.y = -Math.PI / 2;
  boat.add(drum, sari.group, ujang.group);

  const call = makeTag("#1f5c6e", "#ffffff", 0.36);
  call.sprite.visible = false;
  boat.add(call.sprite);
  return { boat, seats: rigs, call, callSignature: "", sari, ujang, beatUntil: 0, lastCall: 0 };
}
