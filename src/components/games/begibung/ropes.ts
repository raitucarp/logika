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
  from: THREE.Vector3;
  to: THREE.Vector3;
  tone: RopeTone;
  /** Where the arrowhead points (null: no arrow). */
  arrow: "to" | "from" | null;
}

const v = (p: THREE.Vector3) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`;
const sig = (ropes: Rope[]) => join(map(ropes, (r) => `${v(r.from)}>${v(r.to)}:${r.tone}:${r.arrow}`), "|");

function toneLook(tone: RopeTone, palette: GamePalette) {
  return match(tone)
    .with("plain", () => ({ color: palette.nila, r: 0.032, opacity: 1 }))
    .with("locked", () => ({ color: palette.gold, r: 0.05, opacity: 1 }))
    .with("chain", () => ({ color: palette.sage, r: 0.04, opacity: 1 }))
    .with("faint", () => ({ color: palette.nila, r: 0.028, opacity: 0.35 }))
    .with("bad", () => ({ color: palette.soga, r: 0.036, opacity: 1 }))
    .with("hot", () => ({ color: palette.gold, r: 0.04, opacity: 1 }))
    .exhaustive();
}

function makeRope(rope: Rope, palette: GamePalette) {
  const look = toneLook(rope.tone, palette);
  const mid = rope.from.clone().lerp(rope.to, 0.5);
  mid.y += 0.3 + rope.from.distanceTo(rope.to) * 0.06;
  const curve = new THREE.QuadraticBezierCurve3(rope.from, mid, rope.to);
  const mat = makeRisoMaterial({ color: look.color, halftone: 0.2, transparent: look.opacity < 1, opacity: look.opacity });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, look.r, 6, false), mat));
  if (rope.arrow) {
    const t = rope.arrow === "to" ? 0.8 : 0.2;
    const dir = curve.getTangentAt(t).multiplyScalar(rope.arrow === "to" ? 1 : -1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(look.r * 2.6, look.r * 6, 10), mat);
    cone.position.copy(curve.getPointAt(t));
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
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
    [...group.children].forEach((c) => dropObject(c));
    ropes.forEach((r) => group.add(makeRope(r, palette)));
  };
  return { group, set, reset: () => (shown.sig = "") };
}

export type Ropes = ReturnType<typeof makeRopes>;
