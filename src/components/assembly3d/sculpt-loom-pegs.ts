import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the relation-weaving workshop: the badge-market bundle plus bamboo, a steel blade and ulos threads. */
export interface LoomMats extends BadgeMats {
  bamboo: THREE.MeshStandardMaterial;
  blade: THREE.MeshStandardMaterial;
  /** Red thread of the morning boats (P) and black thread of the evening boats (Q). */
  ribbonRed: THREE.MeshPhysicalMaterial;
  ribbonBlack: THREE.MeshPhysicalMaterial;
}

export const createLoomMats = (pbr: SharedPBRPack): LoomMats => ({
  ...createBadgeMats(pbr),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.55 }),
  blade: new THREE.MeshStandardMaterial({ color: 0xcfd6dc, roughness: 0.2, metalness: 0.9 }),
  ribbonRed: new THREE.MeshPhysicalMaterial({ color: 0xc8352b, emissive: 0x5a120c, emissiveIntensity: 0.3, roughness: 0.45, sheen: 0.6 }),
  ribbonBlack: new THREE.MeshPhysicalMaterial({ color: 0x24211f, roughness: 0.4, sheen: 0.8, sheenColor: new THREE.Color(0x8a8070) }),
});

/** Heights on a peg where R (low) and S (high) ropes tie on. */
export const PEG_TIE = { low: 0.2, high: 0.3 };

/** A teak peg with a brass cap standing on (x, z) of a board whose top is at `base`. */
export function makePeg(mats: LoomMats, x: number, z: number, base = 0.05, capMat: THREE.Material = mats.gold) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.03, 0.038, 0.34, 12), mats.darkTeak, x, base + 0.17, z));
  g.add(place(new THREE.SphereGeometry(0.045, 14, 10), capMat, x, base + 0.36, z));
  return g;
}

/** A flat teak board, its top at y = 0.05. */
export const makeBoard = (mats: LoomMats, w: number, d: number, round = false) =>
  round
    ? place(new THREE.CylinderGeometry(w / 2, w / 2, 0.05, 40), mats.teak, 0, 0.025, 0)
    : place(new THREE.BoxGeometry(w, 0.05, d), mats.teak, 0, 0.025, 0);

/** Four pegs a, b, c, d on the corners of a square (a back-left, then clockwise seen from above). */
export function squarePegs(half: number): Record<string, THREE.Vector3> {
  const spots: [string, number, number][] = [["a", -half, -half], ["b", half, -half], ["c", half, half], ["d", -half, half]];
  return fromPairs(map(spots, ([id, x, z]) => [id, new THREE.Vector3(x, 0, z)]));
}

/** The tie point on a peg standing at `spot` (board top 0.05). */
export const tie = (spot: THREE.Vector3, level: keyof typeof PEG_TIE) => spot.clone().setY(0.05 + PEG_TIE[level]);

/** Ropes for a list of pairs between pegs; loops for ⟨x, x⟩. */
export function ropes(spots: Record<string, THREE.Vector3>, pairs: [string, string][], mat: THREE.Material, level: keyof typeof PEG_TIE, lift = 0.2) {
  return map(pairs, ([x, y]) =>
    x === y
      ? loopRibbon(tie(spots[x], level), spots[x].clone().setY(0), mat, 0.14)
      : arcRibbon(tie(spots[x], level), tie(spots[y], level), mat, lift, 0.06)
  );
}

/** A thread spool lying on its side: a coloured body between two teak flanges. */
export function makeSpool(mats: LoomMats, mat: THREE.Material, x: number, z: number) {
  const g = new THREE.Group();
  const body = place(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 18), mat, 0, 0, 0);
  g.add(body);
  forEach([-0.09, 0.09], (y) => g.add(place(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 18), mats.darkTeak, 0, y, 0)));
  g.rotation.z = Math.PI / 2;
  g.position.set(x, 0.15, z);
  return g;
}

/** Step 1 · two relations on one set: a board of four pegs, P in red (low) and Q in black (high). */
export function makePegBoard(mats: LoomMats) {
  const g = new THREE.Group();
  g.add(makeBoard(mats, 1.25, 0.95));
  const spots = squarePegs(0.3);
  forEach(Object.values(spots), (p) => g.add(makePeg(mats, p.x, p.z)));
  g.add(...ropes(spots, [["a", "b"], ["b", "c"], ["c", "d"]], mats.ribbonRed, "low"));
  g.add(...ropes(spots, [["b", "a"], ["d", "b"]], mats.ribbonBlack, "high", 0.28));
  g.add(makeSpool(mats, mats.ribbonRed, 0.5, 0.36), makeSpool(mats, mats.ribbonBlack, 0.5, -0.36));
  return g;
}

/** Step 2 · converse: a turntable whose red ropes all point back, with the old direction as gold ghosts. */
export function makeTurntable(mats: LoomMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.CylinderGeometry(0.66, 0.7, 0.04, 40), mats.darkTeak, 0, 0.02, 0));
  const top = makeBoard(mats, 1.16, 0, true);
  top.position.y = 0.065;
  g.add(top);
  const lifted = squarePegs(0.27);
  forEach(Object.values(lifted), (p) => g.add(makePeg(mats, p.x, p.z, 0.09)));
  const raise = (v: THREE.Vector3) => v.clone().add(new THREE.Vector3(0, 0.04, 0));
  const pairs: [string, string][] = [["a", "b"], ["b", "c"], ["c", "d"]];
  g.add(...map(pairs, ([x, y]) => arcRibbon(raise(tie(lifted[y], "low")), raise(tie(lifted[x], "low")), mats.ribbonRed, 0.2, 0.06)));
  g.add(...map(pairs, ([x, y]) => arcRibbon(raise(tie(lifted[x], "high")), raise(tie(lifted[y], "high")), mats.ribbonGhost, 0.24, 0.06)));
  const arc = place(new THREE.TorusGeometry(0.62, 0.018, 8, 40, Math.PI * 0.8), mats.gold, 0, 0.1, 0);
  arc.rotation.x = Math.PI / 2;
  g.add(arc);
  return g;
}
