import * as THREE from "three";
import { times } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import { addAll } from "@/lib/three-add";
import type { StepDirection } from "../engine/types";

/**
 * The load on a raft's front deck: pempek kapal selam saved (the left half)
 * and paper bon slips of debt (the right half), at most eight of each in a
 * 4 × 2 grid. Pieces grow in and shrink out smoothly. A slip raft carries
 * both kinds at once ([a, b]); Ulu's signed raft only one kind (its sign).
 */

const MAX = 8;
const PEMPEK = "#c9934a";
const BON = "#f3ead8";

function spot(index: number, side: StepDirection) {
  const column = index % 4;
  const row = Math.floor(index / 4);
  return { x: side * (0.14 + column * 0.18), z: 0.2 + row * 0.24 };
}

export function makeCargo() {
  const group = new THREE.Group();
  const pempekGeometry = new THREE.SphereGeometry(0.08, 12, 8);
  pempekGeometry.scale(1, 0.75, 1.6);
  const bonGeometry = new THREE.BoxGeometry(0.13, 0.03, 0.18);
  const pempekMaterial = makeRisoMaterial({ color: PEMPEK, halftone: 0.35 });
  const bonMaterial = makeRisoMaterial({ color: BON, halftone: 0.25, ink: "#b83b2a" });
  const make = (geometry: THREE.BufferGeometry, material: THREE.Material, side: StepDirection) => {
    const createMesh = (index: number) => {
      const mesh = shadowed(new THREE.Mesh(geometry, material));
      const at = spot(index, side);
      mesh.position.set(at.x, 0.24, at.z);
      mesh.scale.setScalar(0.001);
      mesh.visible = false;
      mesh.userData.goal = 0;
      mesh.userData.noFrame = true;
      return mesh;
    };
    return times(MAX, createMesh);
  };
  const pempek = make(pempekGeometry, pempekMaterial, -1);
  const bons = make(bonGeometry, bonMaterial, 1);
  addAll(group, ...pempek, ...bons);

  /** Show `a` pempek and `b` bon slips (each capped at eight); `shown` false hides the load. */
  const set = (first: number, second: number, isShown: boolean) => {
    const setPempekGoal = ({ userData }: THREE.Mesh<THREE.BufferGeometry, THREE.Material>, index: number) =>
      (userData.goal = isShown && index < first ? 1 : 0);
    pempek.forEach(setPempekGoal);
    const setBonGoal = ({ userData }: THREE.Mesh<THREE.BufferGeometry, THREE.Material>, index: number) =>
      (userData.goal = isShown && index < second ? 1 : 0);
    bons.forEach(setBonGoal);
  };

  const tick = (deltaSeconds: number) => {
    const growCargoMesh = (mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>) => {
      const { scale, userData } = mesh;
      const nextScale = scale.x + (userData.goal - scale.x) * (1 - Math.exp(-deltaSeconds * 10));
      scale.setScalar(Math.max(0.001, nextScale));
      mesh.visible = nextScale > 0.02;
    };
    return [...pempek, ...bons].forEach(growCargoMesh);
  };

  return { group, set, tick };
}

export type Cargo = ReturnType<typeof makeCargo>;
