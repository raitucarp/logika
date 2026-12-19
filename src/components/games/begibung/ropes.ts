import * as THREE from "three";
import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { dropObject } from "./sprites";

/**
 * The link ropes between rows: a gently sagging rope (lifted in the middle
 * so it reads above the mat) with an arrowhead showing which way the
 * function reads. Locked ropes (laid by Inaq Sinah) are thick and golden,
 * composed ropes green, faint ones lead off into the fading end of an
 * endless row, and a stub ends in nothing when a rule points outside.
 */

export type RopeTone = "plain" | "locked" | "chain" | "faint" | "bad" | "hot";

export interface Rope {
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly tone: RopeTone;
  /** Where the arrowhead points (null: no arrow). */
  readonly arrow: "to" | "from" | null;
}

const v = ({ x, y, z }: THREE.Vector3) => `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
const sig = (ropes: Rope[]) => join(map(ropes, ({ from, to, tone, arrow }) => `${v(from)}>${v(to)}:${tone}:${arrow}`), "|");

function toneLook(tone: RopeTone, palette: GamePalette) {
  const { nila, gold, sage, soga } = palette;
  return match(tone)
    .with("plain", () => ({ color: nila, r: 0.032, opacity: 1 }))
    .with("locked", () => ({ color: gold, r: 0.05, opacity: 1 }))
    .with("chain", () => ({ color: sage, r: 0.04, opacity: 1 }))
    .with("faint", () => ({ color: nila, r: 0.028, opacity: 0.35 }))
    .with("bad", () => ({ color: soga, r: 0.036, opacity: 1 }))
    .with("hot", () => ({ color: gold, r: 0.04, opacity: 1 }))
    .exhaustive();
}

function makeRope(rope: Rope, palette: GamePalette) {
  const { tone, from, to, arrow } = rope;
  const look = toneLook(tone, palette);
  const mid = from.clone().lerp(to, 0.5);
  mid.y += 0.3 + from.distanceTo(to) * 0.06;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const material = makeRisoMaterial({ color: look.color, halftone: 0.2, transparent: look.opacity < 1, opacity: look.opacity });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, look.r, 6, false), material));
  if (arrow) {
    const t = arrow === "to" ? 0.8 : 0.2;
    const direction = curve.getTangentAt(t).multiplyScalar(arrow === "to" ? 1 : -1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(look.r * 2.6, look.r * 6, 10), material);
    cone.position.copy(curve.getPointAt(t));
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    group.add(cone);
  }
  group.renderOrder = 3;
  return group;
}

export function makeRopes(palette: GamePalette) {
  const group = new THREE.Group();
  const shown = { sig: "" };
  const set = (ropes: Rope[]) => {
    const next = sig(ropes);
    if (next === shown.sig) return;
    shown.sig = next;
    [...group.children].forEach((child) => dropObject(child));
    ropes.forEach((rope) => group.add(makeRope(rope, palette)));
  };
  return { group, set, reset: () => (shown.sig = "") };
}

export type Ropes = ReturnType<typeof makeRopes>;
