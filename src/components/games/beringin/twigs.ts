import * as THREE from "three";
import { clamp } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import { dropObject, hitMesh } from "./sprites";

/**
 * A twig of the banyan: a bark tube bowed between a lower knot and a higher
 * one (or hanging down to the soil as an aerial root). It grows along its
 * length, glows when hovered for pruning, drops when cut, and browns, droops
 * and falls when illegal growth withers.
 */

const BARK = "#7a5230";
const HOT = "#d9a441";
const DEAD = "#8f8577";
const SEGMENTS = 18;
const RADIAL = 7;

export interface TwigShape {
  /** Sideways bow (world units) for fused twigs and loops, so they never hide a straight twig. */
  readonly bend?: number;
  readonly radius?: number;
  /** A clickable fat hit tube (prune phase). */
  readonly pick?: boolean;
}

export interface TwigView {
  readonly key: string;
  readonly group: THREE.Group;
  readonly setHot: (isOn: boolean) => void;
  /** Stop answering the pointer (after the prune phase). */
  readonly lock: () => void;
  /** Animates the twig away: "cut" drops it, "wither" browns and droops it first. */
  readonly fall: (how: "cut" | "wither") => Promise<void>;
  readonly tick: (deltaSeconds: number) => void;
}

/** The bowed path from a to b: branches leave their knot upward, then lean toward the child. */
function curveOf(point: THREE.Vector3, otherPoint: THREE.Vector3, bend: number) {
  const mid = point.clone().lerp(otherPoint, 0.5);
  const direction = otherPoint.clone().sub(point);
  const side = new THREE.Vector3(-direction.y, direction.x, 0).normalize().multiplyScalar(bend);
  const ctrl = bend !== 0 ? mid.add(side).setZ(mid.z + 0.25) : new THREE.Vector3(point.x * 0.7 + otherPoint.x * 0.3, mid.y, mid.z + 0.12);
  return new THREE.QuadraticBezierCurve3(point, ctrl, otherPoint);
}

interface TwigState {
  grow: number;
  fall: number;
  how: "cut" | "wither";
  done: (() => void) | null;
}

export function makeTwig(key: string, point: THREE.Vector3, otherPoint: THREE.Vector3, shape: TwigShape = {}): TwigView {
  const group = new THREE.Group();
  const curve = curveOf(point, otherPoint, shape.bend ?? 0);
  const radius = shape.radius ?? 0.07;
  const geometry = new THREE.TubeGeometry(curve, SEGMENTS, radius, RADIAL, false);
  const material = makeRisoMaterial({ color: BARK, halftone: 0.45, transparent: true, opacity: 1 });
  const tube = shadowed(new THREE.Mesh(geometry, material));
  group.add(tube);
  if (shape.pick) {
    const hit = hitMesh(new THREE.TubeGeometry(curve, 10, Math.max(0.22, radius * 2), 6, false));
    group.add(pickable(hit, { twig: key }));
    pickable(group, { twig: key });
  }
  const full = geometry.index?.count ?? 0;
  const st: TwigState = { grow: 0, fall: -1, how: "cut", done: null };
  geometry.setDrawRange(0, 0);

  const tick = (deltaSeconds: number) => {
    if (st.grow < 1) {
      st.grow = Math.min(1, st.grow + deltaSeconds * 2.6);
      geometry.setDrawRange(0, Math.ceil((full * st.grow) / (RADIAL * 6)) * RADIAL * 6);
    }
    if (st.fall < 0) return;
    st.fall += deltaSeconds;
    const brown = st.how === "wither" ? clamp(st.fall / 0.45, 0, 1) : 1;
    material.color.set(BARK).lerp(new THREE.Color(DEAD), brown);
    const drop = clamp((st.fall - (st.how === "wither" ? 0.45 : 0)) / 0.7, 0, 1);
    group.position.y = -drop * drop * 1.6;
    group.rotation.z = drop * 0.12;
    material.opacity = 1 - drop;
    if (drop >= 1 && st.done) {
      const { done } = st;
      st.done = null;
      dropObject(group);
      done();
    }
  };

  return {
    key,
    group,
    setHot: (isOn) => {
      if (st.fall >= 0) return;
      material.color.set(isOn ? HOT : BARK);
      material.emissive.set(isOn ? HOT : "#000000");
      material.emissiveIntensity = isOn ? 0.35 : 0;
    },
    lock: () => group.traverse(({ userData }) => (userData.pick = false)),
    fall: (how) =>
      new Promise<void>((resolve) => {
        Object.assign(st, { fall: 0, how, done: resolve, grow: 1 });
        geometry.setDrawRange(0, full);
        material.emissiveIntensity = 0;
        group.traverse(({ userData }) => (userData.pick = false));
      }),
    tick,
  };
}
