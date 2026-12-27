import * as THREE from "three";
import { constant, flatMap, forEach, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeHitTube, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette, HitTubeShape } from "../engine";
import { HEAD_Y } from "./figures";
import { addAll } from "@/lib/three-add";

/**
 * Kinship ropes between housed villagers, one per known testimony: a slack
 * rope when both live under one roof, a taut glowing rope when a testimony
 * links two different houses (they must merge: [a] = [b]), and a broken red
 * rope of glowing beads when two villagers said to be non-kin share a house.
 */

const descendants = (node: THREE.Object3D): THREE.Object3D[] => [node, ...flatMap(node.children, descendants)];

/**
 * The fingertip reach of a rope. Drawn ropes are 1–2 CSS px thick at 375 px (about 25 px per unit); a hidden tube
 * 0.22 units round (about 11 px across) takes the tap. A short rope is also small enough for the picker's touch
 * floor, which may add up to 22 px on each side when no other target is as near. Wider would cover the houses the
 * ropes cross. The ends stay bare, so a tap on a
 * villager's head still takes the villager.
 */
const ROPE_REACH: HitTubeShape = { radius: 0.22, trim: 0.2 };

export type RopeKind = "calm" | "taut" | "clash";

export interface Rope {
  readonly index: number;
  readonly start: THREE.Vector3;
  readonly end: THREE.Vector3;
  readonly kind: RopeKind;
}

const lift = (kind: RopeKind, length: number) =>
  match(kind)
    .with("calm", constant(0.22 + length * 0.08))
    .with("taut", constant(0.45 + length * 0.13))
    .with("clash", constant(0.35 + length * 0.1))
    .exhaustive();

export function curveOf(rope: Rope) {
  const { start: otherStart, end: otherEnd, kind } = rope;
  const start = otherStart.clone().setY(HEAD_Y);
  const end = otherEnd.clone().setY(HEAD_Y);
  const mid = start
    .clone()
    .lerp(end, 0.5)
    .setY(HEAD_Y + lift(kind, start.distanceTo(end)));
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

const roundCoordinate = (coordinate: number) => coordinate.toFixed(2);
const describeRope = ({ index, kind, start, end }: Rope) => [
  index,
  kind,
  start.toArray().map(roundCoordinate),
  end.toArray().map(roundCoordinate),
];

export function createRopes(root: THREE.Group, palette: GamePalette) {
  const { sage, soga } = palette;
  const group = new THREE.Group();
  root.add(group);
  const materials = {
    calm: makeRisoMaterial({ color: sage, halftone: 0.15 }),
    taut: makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.4, halftone: 0.1 }),
    clash: makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.6, halftone: 0.1 }),
  };
  const bead = new THREE.SphereGeometry(0.045, 8, 6);
  const seen = { key: "" };

  const clear = () => {
    const removeRope = (child: THREE.Object3D) => {
      child.removeFromParent();
      const disposeRopeGeometry = (descendant: THREE.Object3D) => {
        if (descendant instanceof THREE.Mesh && descendant.geometry !== bead) descendant.geometry.dispose();
      };
      forEach(descendants(child), disposeRopeGeometry);
    };
    return forEach([...group.children], removeRope);
  };

  const build = (rope: Rope) => {
    const { index, kind } = rope;
    const holder = pickable(new THREE.Group(), { rope: index });
    const curve = curveOf(rope);
    holder.add(makeHitTube(curve, ROPE_REACH));
    if (kind !== "clash") {
      holder.add(
        new THREE.Mesh(new THREE.TubeGeometry(curve, 28, kind === "taut" ? 0.035 : 0.022, 6, false), materials[kind])
      );
      return holder;
    }
    const createBead = (index: number) => {
      const mesh = new THREE.Mesh(bead, materials.clash);
      mesh.position.copy(curve.getPoint(index / 12));
      return mesh;
    };
    const beads = times(13, createBead);
    addAll(holder, ...beads);
    return holder;
  };

  const synchronize = (ropes: Rope[]) => {
    const key = JSON.stringify(map(ropes, describeRope));
    if (key === seen.key) return;
    seen.key = key;
    clear();
    const built = map(ropes, build);
    if (built.length) group.add(...built);
  };

  const tick = (elapsed: number) => {
    materials.taut.emissiveIntensity = 0.35 + Math.sin(elapsed * 5) * 0.25;
    materials.clash.emissiveIntensity = 0.5 + Math.sin(elapsed * 8) * 0.35;
  };

  return { synchronize, tick };
}

export type Ropes = ReturnType<typeof createRopes>;
