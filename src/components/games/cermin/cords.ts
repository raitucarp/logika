import * as THREE from "three";
import { flatMap, forEach, map, minBy, range, sumBy } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import { screenOffset, toScreen } from "./frame";
import { exists, liveContents, type World } from "./rules";
import type { Spec } from "./types";

/**
 * Catalogue cords: an arched rope from a cabinet's crown to every member it
 * holds (fruits, spices, other cabinets), ending in a small arrowhead. A
 * cabinet holding itself shows its mirror ring instead of a cord. A cord
 * that would run behind another thing's name swerves sideways round it.
 */

/** Sideways swerves (screen units, at the arch's control point) tried in turn. */
const SWAYS = [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8];

/** A name shown in the hall: whose it is, its world centre and size, and whether it shows. */
export interface NameSpot {
  id: string;
  at: THREE.Vector3;
  size: THREE.Vector3;
  shown: boolean;
}

/** The arched path of a cord from `a` to `b` (higher arches for longer cords), swerving `sway` to the side. */
export function cordCurve(a: THREE.Vector3, b: THREE.Vector3, sway = 0) {
  const lift = 0.55 + a.distanceTo(b) * 0.2;
  const mid = a.clone().lerp(b, 0.5).setY(Math.max(a.y, b.y) + lift).add(screenOffset(sway, 0));
  return new THREE.QuadraticBezierCurve3(a, mid, b.clone().setY(b.y + 0.08));
}

/** How many of a curve's sample points fall on a name other than those of its own ends. */
const crossings = (curve: THREE.QuadraticBezierCurve3, names: NameSpot[]) => {
  const boxes = map(names, (n) => ({ c: toScreen(n.at), w: n.size.x / 2, h: n.size.y / 2 }));
  return sumBy(range(2, 31), (i) => {
    const p = toScreen(curve.getPoint(i / 32));
    return boxes.some((b) => Math.abs(p.sx - b.c.sx) < b.w && Math.abs(p.sy - b.c.sy) < b.h) ? 1 : 0;
  });
};

export function createCords(
  root: THREE.Group,
  spec: Spec,
  colorOf: (cab: string) => string,
  anchorOf: (id: string) => THREE.Vector3,
  namesOf: () => NameSpot[]
) {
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
    const names = namesOf().filter((n) => n.shown && n.id !== from && n.id !== to);
    const [a, b] = [anchorOf(from), anchorOf(to)];
    const curve = minBy(map(SWAYS, (sway) => cordCurve(a, b, sway)), (c) => crossings(c, names)) ?? cordCurve(a, b);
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

  /** Rebuilds the cords at the next sync (their anchors moved). */
  const invalidate = () => (state.key = "");

  return { sync, invalidate };
}
