import * as THREE from "three";
import { constant, difference, floor, forEach, map, min, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, shadowed } from "../engine";
import { addAll } from "@/lib/three-add";
import { gridX, GRID_Z } from "./plan";
import { reach } from "./rules";
import type { Pair, Specification } from "./types";

type Sign = 1 | -1;

/**
 * The laid rails. A rail is a whole line through the factory: on each side
 * it runs to the window edge (and on, the garden continues) or stops in
 * front of the first boulder. Each side is two steel strips on wooden
 * sleepers, starting at the rim of the turntable.
 */

const STEEL = "#4a4f5c";
const SLEEPER = "#7a5634";
const START = 0.4;

/** Unit step of a line in the site frame (one lattice step along ⟨p, q⟩). */
export const stepOf = (line: Pair) => new THREE.Vector3(line[0] * gridX, 0, -line[1] * GRID_Z);

/** How far (in lattice steps) a line runs inside the window on one side, plus a small overhang. */
export function span(specification: Specification, line: Pair, sign: Sign, over = 0.45) {
  const [numerator, denominator] = [line[0] * sign, line[1] * sign];
  const limit = (component: number, low: number, high: number) =>
    match(component)
      .when(constant(component > 0), constant((high + over) / component))
      .when(constant(component < 0), constant((low - over) / component))
      .otherwise(constant(Infinity));
  return Math.max(
    0,
    min([
      limit(numerator, specification.window.leaves[0], specification.window.leaves[1]),
      limit(denominator, specification.window.water[0], specification.window.water[1]),
    ]) ?? 0
  );
}

interface Materials {
  readonly steel: THREE.Material;
  readonly wood: THREE.Material;
}

/** A straight piece of track from the turntable rim along `dir` for `len` site units. */
function track(direction: THREE.Vector3, length: number, materials: Materials) {
  const { steel, wood } = materials;
  const group = new THREE.Group();
  group.rotation.y = Math.atan2(-direction.z, direction.x);
  const run = Math.max(0.01, length - START);
  const createStrip = (off: number) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.BoxGeometry(run, 0.035, 0.035), steel), true, false);
    mesh.position.set(START + run / 2, 0.05, off);
    return mesh;
  };
  const strips = map([-0.07, 0.07], createStrip);
  const count = Math.max(1, floor(run / 0.26));
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.025, 0.24), wood, count);
  const placeSleeper = (index: number) =>
    sleepers.setMatrixAt(index, new THREE.Matrix4().makeTranslation(START + 0.13 + index * 0.26, 0.02, 0));
  times(count, placeSleeper);
  sleepers.receiveShadow = true;
  return addAll(group, ...strips, sleepers);
}

export function buildRails(specification: Specification) {
  const group = new THREE.Group();
  const materials = {
    steel: makeRisoMaterial({ color: STEEL, halftone: 0.2, metalness: 0.4 }),
    wood: makeRisoMaterial({ color: SLEEPER, halftone: 0.45 }),
  };
  const laid = new Map<string, THREE.Group>();

  /** One rail (both sides of the factory) of the line ⟨p, q⟩. */
  const rail = (line: Pair) => {
    const group = new THREE.Group();
    const step = stepOf(line);
    const createSide = (sign: Sign) => {
      const extent = reach(specification, line, sign);
      const steps = extent.rock ? extent.dayIndex + 0.55 : span(specification, line, sign);
      const length = steps * step.length();
      return length > START + 0.05 ? track(step.clone().multiplyScalar(sign).normalize(), length, materials) : null;
    };
    const sides = map([1, -1] as const, createSide);
    return addAll(group, ...sides);
  };

  /** Shows exactly the rails in `keys` ("p,q" of each line); new ones drop in. */
  const setRails = (keys: string[]) => {
    const layRail = (key: string) => {
      const [numerator, denominator] = key.split(",").map(Number);
      const otherGroup = rail([numerator, denominator]);
      otherGroup.position.y = 0.4;
      otherGroup.userData.fall = true;
      laid.set(key, otherGroup);
      addAll(group, otherGroup);
    };
    forEach(difference(keys, [...laid.keys()]), layRail);
  };

  /** New rails settle onto the slope. */
  const tick = (deltaSeconds: number) => {
    const settleRail = ({ userData, position }: THREE.Group) => {
      if (!userData.fall) return;
      position.y = Math.max(0, position.y - deltaSeconds * 1.6);
      userData.fall = position.y > 0;
    };
    return laid.forEach(settleRail);
  };

  return { group, setRails, tick };
}

export type Rails = ReturnType<typeof buildRails>;
