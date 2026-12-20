import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import { hasArrow } from "./prop-relation-math";
import { arrowIn, arrowTone, type GraphFocus } from "./prop-witness";

/** One possible arrow ⟨x, y⟩ of the market: drawn when it is in R, or as a ghost when a badge misses it. */
export interface Ribbon {
  readonly key: string;
  readonly x: string;
  readonly y: string;
  readonly isPresent: boolean;
  readonly group: THREE.Group;
  readonly tube: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
}

const UP = new THREE.Vector3(0, 1, 0);
const COLORS = {
  idle: new THREE.Color(0xf3e3c3),
  support: new THREE.Color(0x2bb3a3),
  witness: new THREE.Color(0xf06449),
  dimension: new THREE.Color(0x8a94a6),
  ghost: new THREE.Color(0xe6be5c),
};

export const ribbonKey = (x: string, y: string) => `${x}>${y}`;

/** Arching curve between two roof tops; it leans left of the travel direction so ⟨x, y⟩ ≠ ⟨y, x⟩ visibly. */
function arcCurve(from: THREE.Vector3, to: THREE.Vector3) {
  const direction = to.clone().sub(from);
  const side = new THREE.Vector3().crossVectors(UP, direction).normalize().multiplyScalar(-0.42);
  const mid = from
    .clone()
    .add(to)
    .multiplyScalar(0.5)
    .add(side)
    .add(new THREE.Vector3(0, 0.75 + direction.length() * 0.18, 0));
  return new THREE.QuadraticBezierCurve3(from, mid, to);
}

/** A petal loop that leaves a roof, swings outward and comes back to the same stall. */
function loopCurve(top: THREE.Vector3) {
  const out = new THREE.Vector3(top.x, 0, top.z).normalize();
  const side = new THREE.Vector3().crossVectors(UP, out);
  const at = (outward: number, upward: number, sideways: number) =>
    top
      .clone()
      .add(out.clone().multiplyScalar(outward))
      .add(new THREE.Vector3(0, upward, 0))
      .add(side.clone().multiplyScalar(sideways));
  return new THREE.CatmullRomCurve3([
    at(0.05, 0.02, -0.12),
    at(0.3, 0.6, -0.22),
    at(0.75, 0.62, 0),
    at(0.7, 0.18, 0.2),
    at(0.28, -0.08, 0.14),
  ]);
}

function makeRibbon(x: string, y: string, isPresent: boolean, from: THREE.Vector3, to: THREE.Vector3): Ribbon {
  const curve = x === y ? loopCurve(from) : arcCurve(from, to);
  const material = new THREE.MeshStandardMaterial({
    color: COLORS.idle,
    roughness: 0.35,
    metalness: 0.15,
    transparent: true,
  });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.035, 10, false), material);
  tube.userData.ribbonKey = ribbonKey(x, y);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 14), material);
  head.position.copy(curve.getPointAt(0.96));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(0.96).normalize());
  const group = new THREE.Group();
  group.add(tube, head);
  group.visible = isPresent;
  return { key: ribbonKey(x, y), x, y, isPresent, group, tube, material };
}

/** Builds every ordered pair of stalls once; `tops` maps stall id → roof-top anchor. */
export function buildRibbons(ids: string[], tops: Record<string, THREE.Vector3>, relation: PropertiesArrow[]) {
  const createBuildRibbon = (x: string) => {
    const makeRibbonId = (y: string) => makeRibbon(x, y, hasArrow(relation, x, y), tops[x], tops[y]);
    return map(ids, makeRibbonId);
  };
  return flatMap(ids, createBuildRibbon);
}

type Paint = { color: THREE.Color; opacity: number; glow: number; isVisible: boolean };

const whenIdle = () => ({ color: COLORS.idle, opacity: 1, glow: 0.12, isVisible: true });
const whenSupport = () => ({ color: COLORS.support, opacity: 1, glow: 0.35, isVisible: true });
const whenFaded = () => ({ color: COLORS.dimension, opacity: 0.25, glow: 0, isVisible: true });

/** Per-frame colouring: spotlight the witnesses of the focused badge and the hovered ribbon. */
export function paintRibbons(ribbons: Ribbon[], focus: GraphFocus | null, hovered: string | null, elapsed: number) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5);
  const paintRibbon = ({ isPresent, x, y, key, group, material }: Ribbon) => {
    const whenWitness = () => ({ color: COLORS.witness, opacity: 1, glow: 0.35 + pulse * 0.5, isVisible: true });
    const paint: Paint = isPresent
      ? match(arrowTone(focus, x, y))
          .with("idle", whenIdle)
          .with("support", whenSupport)
          .with("witness", whenWitness)
          .with("dim", whenFaded)
          .exhaustive()
      : {
          color: COLORS.ghost,
          opacity: 0.25 + pulse * 0.35,
          glow: 0.4,
          isVisible: focus !== null && arrowIn(focus.missing, x, y),
        };
    const isLit = hovered === key;
    group.visible = paint.isVisible;
    material.color.copy(paint.color);
    material.emissive.copy(paint.color);
    material.emissiveIntensity = isLit ? 0.9 : paint.glow;
    material.opacity = paint.opacity;
    material.depthWrite = paint.opacity > 0.9;
  };
  forEach(ribbons, paintRibbon);
}
