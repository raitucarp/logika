import * as THREE from "three";
import { flatMap, forEach, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { HEAD_Y } from "./figures";
import { addAll } from "@/lib/three-add";

/**
 * Kinship ropes between housed villagers, one per known testimony: a slack
 * rope when both live under one roof, a taut glowing rope when a testimony
 * links two different houses (they must merge: [a] = [b]), and a broken red
 * rope of glowing beads when two villagers said to be non-kin share a house.
 */

const descendants = (node: THREE.Object3D): THREE.Object3D[] => [node, ...flatMap(node.children, descendants)];

export type RopeKind = "calm" | "taut" | "clash";

export interface Rope {
  readonly i: number;
  readonly a: THREE.Vector3;
  readonly b: THREE.Vector3;
  readonly kind: RopeKind;
}

const lift = (kind: RopeKind, length: number) =>
  match(kind)
    .with("calm", () => 0.22 + length * 0.08)
    .with("taut", () => 0.45 + length * 0.13)
    .with("clash", () => 0.35 + length * 0.1)
    .exhaustive();

export function curveOf(rope: Rope) {
  const { a, b, kind } = rope;
  const start = a.clone().setY(HEAD_Y);
  const end = b.clone().setY(HEAD_Y);
  const mid = start
    .clone()
    .lerp(end, 0.5)
    .setY(HEAD_Y + lift(kind, start.distanceTo(end)));
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

export function createRopes(root: THREE.Group, palette: GamePalette) {
  const { sage, soga } = palette;
  const group = new THREE.Group();
  root.add(group);
  const mats = {
    calm: makeRisoMaterial({ color: sage, halftone: 0.15 }),
    taut: makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.4, halftone: 0.1 }),
    clash: makeRisoMaterial({ color: soga, emissive: soga, emissiveIntensity: 0.6, halftone: 0.1 }),
  };
  const bead = new THREE.SphereGeometry(0.045, 8, 6);
  const seen = { key: "" };

  const clear = () =>
    forEach([...group.children], (child) => {
      child.removeFromParent();
      forEach(descendants(child), (descendant) => {
        if (descendant instanceof THREE.Mesh && descendant.geometry !== bead) descendant.geometry.dispose();
      });
    });

  const build = (rope: Rope) => {
    const { i, kind } = rope;
    const holder = pickable(new THREE.Group(), { rope: i });
    const curve = curveOf(rope);
    if (kind !== "clash") {
      holder.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, kind === "taut" ? 0.035 : 0.022, 6, false), mats[kind]));
      return holder;
    }
    const beads = times(13, (index) => {
      const mesh = new THREE.Mesh(bead, mats.clash);
      mesh.position.copy(curve.getPoint(index / 12));
      return mesh;
    });
    addAll(holder, ...beads);
    return holder;
  };

  const sync = (ropes: Rope[]) => {
    const key = JSON.stringify(map(ropes, ({ i, kind, a, b }) => [i, kind, a.toArray().map((v) => v.toFixed(2)), b.toArray().map((v) => v.toFixed(2))]));
    if (key === seen.key) return;
    seen.key = key;
    clear();
    const built = map(ropes, build);
    if (built.length) group.add(...built);
  };

  const tick = (elapsed: number) => {
    mats.taut.emissiveIntensity = 0.35 + Math.sin(elapsed * 5) * 0.25;
    mats.clash.emissiveIntensity = 0.5 + Math.sin(elapsed * 8) * 0.35;
  };

  return { sync, tick };
}

export type Ropes = ReturnType<typeof createRopes>;
