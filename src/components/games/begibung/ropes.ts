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

const vectorKey = ({ x, y, z }: THREE.Vector3) => `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;

const describeRope = ({ from, to, tone, arrow }: Rope) => `${vectorKey(from)}>${vectorKey(to)}:${tone}:${arrow}`;
const signature = (ropes: Rope[]) => join(map(ropes, describeRope), "|");

function toneLook(tone: RopeTone, palette: GamePalette) {
  const { nila, gold, sage, soga } = palette;
  const whenPlain = () => ({ color: nila, radius: 0.032, opacity: 1 });
  const whenLocked = () => ({ color: gold, radius: 0.05, opacity: 1 });
  const whenChain = () => ({ color: sage, radius: 0.04, opacity: 1 });
  const whenFaint = () => ({ color: nila, radius: 0.028, opacity: 0.35 });
  const whenBad = () => ({ color: soga, radius: 0.036, opacity: 1 });
  const whenHot = () => ({ color: gold, radius: 0.04, opacity: 1 });
  return match(tone)
    .with("plain", whenPlain)
    .with("locked", whenLocked)
    .with("chain", whenChain)
    .with("faint", whenFaint)
    .with("bad", whenBad)
    .with("hot", whenHot)
    .exhaustive();
}

function makeRope(rope: Rope, palette: GamePalette) {
  const { tone, from, to, arrow } = rope;
  const look = toneLook(tone, palette);
  const mid = from.clone().lerp(to, 0.5);
  mid.y += 0.3 + from.distanceTo(to) * 0.06;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  const material = makeRisoMaterial({
    color: look.color,
    halftone: 0.2,
    transparent: look.opacity < 1,
    opacity: look.opacity,
  });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, look.radius, 6, false), material));
  if (arrow) {
    const arrowProgress = arrow === "to" ? 0.8 : 0.2;
    const direction = curve.getTangentAt(arrowProgress).multiplyScalar(arrow === "to" ? 1 : -1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(look.radius * 2.6, look.radius * 6, 10), material);
    cone.position.copy(curve.getPointAt(arrowProgress));
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    group.add(cone);
  }
  group.renderOrder = 3;
  return group;
}

const dropObjectForSet = (child: THREE.Object3D) => dropObject(child);

export function makeRopes(palette: GamePalette) {
  const group = new THREE.Group();
  const shown = { signature: "" };
  const set = (ropes: Rope[]) => {
    const next = signature(ropes);
    if (next === shown.signature) return;
    shown.signature = next;
    [...group.children].forEach(dropObjectForSet);
    const addRope = (rope: Rope) => group.add(makeRope(rope, palette));
    ropes.forEach(addRope);
  };
  return { group, set, reset: () => (shown.signature = "") };
}

export type Ropes = ReturnType<typeof makeRopes>;
