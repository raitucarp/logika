import * as THREE from "three";
import { times } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import { addAll } from "@/lib/three-add";

/**
 * The load on a raft's front deck: pempek kapal selam saved (the left half)
 * and paper bon slips of debt (the right half), at most eight of each in a
 * 4 × 2 grid. Pieces grow in and shrink out smoothly. A slip raft carries
 * both kinds at once ([a, b]); Ulu's signed raft only one kind (its sign).
 */

const MAX = 8;
const PEMPEK = "#c9934a";
const BON = "#f3ead8";

function spot(i: number, side: -1 | 1) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { x: side * (0.14 + col * 0.18), z: 0.2 + row * 0.24 };
}

export function makeCargo() {
  const group = new THREE.Group();
  const pempekGeo = new THREE.SphereGeometry(0.08, 12, 8);
  pempekGeo.scale(1, 0.75, 1.6);
  const bonGeo = new THREE.BoxGeometry(0.13, 0.03, 0.18);
  const pempekMat = makeRisoMaterial({ color: PEMPEK, halftone: 0.35 });
  const bonMat = makeRisoMaterial({ color: BON, halftone: 0.25, ink: "#b83b2a" });
  const make = (geo: THREE.BufferGeometry, mat: THREE.Material, side: -1 | 1) =>
    times(MAX, (i) => {
      const mesh = shadowed(new THREE.Mesh(geo, mat));
      const at = spot(i, side);
      mesh.position.set(at.x, 0.24, at.z);
      mesh.scale.setScalar(0.001);
      mesh.visible = false;
      mesh.userData.goal = 0;
      mesh.userData.noFrame = true;
      return mesh;
    });
  const pempek = make(pempekGeo, pempekMat, -1);
  const bons = make(bonGeo, bonMat, 1);
  addAll(group, ...pempek, ...bons);

  /** Show `a` pempek and `b` bon slips (each capped at eight); `shown` false hides the load. */
  const set = (a: number, b: number, shown: boolean) => {
    pempek.forEach((m, i) => (m.userData.goal = shown && i < a ? 1 : 0));
    bons.forEach((m, i) => (m.userData.goal = shown && i < b ? 1 : 0));
  };

  const tick = (dt: number) =>
    [...pempek, ...bons].forEach((m) => {
      const s = m.scale.x + (m.userData.goal - m.scale.x) * (1 - Math.exp(-dt * 10));
      m.scale.setScalar(Math.max(0.001, s));
      m.visible = s > 0.02;
    });

  return { group, set, tick };
}

export type Cargo = ReturnType<typeof makeCargo>;
