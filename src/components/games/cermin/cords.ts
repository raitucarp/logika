import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import { exists, liveContents, type World } from "./rules";
import type { Spec } from "./types";

/**
 * Catalogue cords: an arched rope from a cabinet's crown to every member it
 * holds (fruits, spices, other cabinets), ending in a small arrowhead. A
 * cabinet holding itself shows its mirror ring instead of a cord.
 */
/** The arched path of a cord from `a` to `b` (higher arches for longer cords). */
export function cordCurve(a: THREE.Vector3, b: THREE.Vector3) {
  const lift = 0.55 + a.distanceTo(b) * 0.2;
  const mid = a.clone().lerp(b, 0.5).setY(Math.max(a.y, b.y) + lift);
  return new THREE.QuadraticBezierCurve3(a, mid, b.clone().setY(b.y + 0.08));
}

export function createCords(root: THREE.Group, spec: Spec, colorOf: (cab: string) => string, anchorOf: (id: string) => THREE.Vector3) {
  const group = new THREE.Group();
  root.add(group);
  const materials = new Map(
    map(spec.cabinets, (c) => [c.id, makeRisoMaterial({ color: colorOf(c.id), emissive: colorOf(c.id), emissiveIntensity: 0.25, halftone: 0.15 })] as const)
  );
  const head = new THREE.ConeGeometry(0.07, 0.18, 8);
  const state = { key: "" };

  const clear = () =>
    forEach([...group.children], (child) => {
      child.removeFromParent();
      if (child instanceof THREE.Mesh && child.geometry !== head) child.geometry.dispose();
    });

  const cord = (from: string, to: string, material: THREE.Material) => {
    const curve = cordCurve(anchorOf(from), anchorOf(to));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.026, 6, false), material);
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(curve.getPoint(0.97));
    tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.97).normalize());
    tube.raycast = () => undefined;
    tip.raycast = () => undefined;
    return [tube, tip];
  };

  /** Rebuilds every cord (only when the catalogue or a position changed). */
  const sync = (world: World, key: string) => {
    if (key === state.key) return;
    state.key = key;
    clear();
    const meshes = flatMap(spec.cabinets, (c) => {
      const material = materials.get(c.id);
      return material && exists(world, c.id) ? flatMap(liveContents(world, c.id), (x) => (x === c.id ? [] : cord(c.id, x, material))) : [];
    });
    if (meshes.length) group.add(...meshes);
  };

  return { sync };
}
