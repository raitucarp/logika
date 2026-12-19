import * as THREE from "three";
import { difference, floor, forEach, map, min, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, shadowed } from "../engine";
import { addAll } from "@/lib/three-add";
import { GX, GZ } from "./plan";
import { reach } from "./rules";
import type { Pair, Spec } from "./types";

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
export const stepOf = (line: Pair) => new THREE.Vector3(line[0] * GX, 0, -line[1] * GZ);

/** How far (in lattice steps) a line runs inside the window on one side, plus a small overhang. */
export function span(spec: Spec, line: Pair, sign: 1 | -1, over = 0.45) {
  const [p, q] = [line[0] * sign, line[1] * sign];
  const lim = (v: number, lo: number, hi: number) => match(v)
    .when(() => v > 0, () => (hi + over) / v)
    .when(() => v < 0, () => (lo - over) / v)
    .otherwise(() => Infinity);
  return Math.max(0, min([lim(p, spec.window.a[0], spec.window.a[1]), lim(q, spec.window.b[0], spec.window.b[1])]) ?? 0);
}

/** A straight piece of track from the turntable rim along `dir` for `len` site units. */
function track(direction: THREE.Vector3, length: number, mats: { readonly steel: THREE.Material; readonly wood: THREE.Material }) {
  const { steel, wood } = mats;
  const group = new THREE.Group();
  group.rotation.y = Math.atan2(-direction.z, direction.x);
  const run = Math.max(0.01, length - START);
  const strips = map([-0.07, 0.07], (off) => {
    const mesh = shadowed(new THREE.Mesh(new THREE.BoxGeometry(run, 0.035, 0.035), steel), true, false);
    mesh.position.set(START + run / 2, 0.05, off);
    return mesh;
  });
  const count = Math.max(1, floor(run / 0.26));
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.025, 0.24), wood, count);
  times(count, (index) => sleepers.setMatrixAt(index, new THREE.Matrix4().makeTranslation(START + 0.13 + index * 0.26, 0.02, 0)));
  sleepers.receiveShadow = true;
  return addAll(group, ...strips, sleepers);
}

export function buildRails(spec: Spec) {
  const group = new THREE.Group();
  const mats = { steel: makeRisoMaterial({ color: STEEL, halftone: 0.2, metalness: 0.4 }), wood: makeRisoMaterial({ color: SLEEPER, halftone: 0.45 }) };
  const laid = new Map<string, THREE.Group>();

  /** One rail (both sides of the factory) of the line ⟨p, q⟩. */
  const rail = (line: Pair) => {
    const group = new THREE.Group();
    const step = stepOf(line);
    const sides = map([1, -1] as const, (sign) => {
      const r = reach(spec, line, sign);
      const steps = r.rock ? r.k + 0.55 : span(spec, line, sign);
      const length = steps * step.length();
      return length > START + 0.05 ? track(step.clone().multiplyScalar(sign).normalize(), length, mats) : null;
    });
    return addAll(group, ...sides);
  };

  /** Shows exactly the rails in `keys` ("p,q" of each line); new ones drop in. */
  const setRails = (keys: string[]) => {
    forEach(difference(keys, [...laid.keys()]), (key) => {
      const [p, q] = key.split(",").map(Number);
      const otherGroup = rail([p, q]);
      otherGroup.position.y = 0.4;
      otherGroup.userData.fall = true;
      laid.set(key, otherGroup);
      addAll(group, otherGroup);
    });
  };

  /** New rails settle onto the slope. */
  const tick = (deltaSeconds: number) =>
    laid.forEach(({ userData, position }) => {
      if (!userData.fall) return;
      position.y = Math.max(0, position.y - deltaSeconds * 1.6);
      userData.fall = position.y > 0;
    });

  return { group, setRails, tick };
}

export type Rails = ReturnType<typeof buildRails>;
