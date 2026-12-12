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
  bend?: number;
  radius?: number;
  /** A clickable fat hit tube (prune phase). */
  pick?: boolean;
}

export interface TwigView {
  key: string;
  group: THREE.Group;
  setHot: (on: boolean) => void;
  /** Stop answering the pointer (after the prune phase). */
  lock: () => void;
  /** Animates the twig away: "cut" drops it, "wither" browns and droops it first. */
  fall: (how: "cut" | "wither") => Promise<void>;
  tick: (dt: number) => void;
}

/** The bowed path from a to b: branches leave their knot upward, then lean toward the child. */
function curveOf(a: THREE.Vector3, b: THREE.Vector3, bend: number) {
  const mid = a.clone().lerp(b, 0.5);
  const dir = b.clone().sub(a);
  const side = new THREE.Vector3(-dir.y, dir.x, 0).normalize().multiplyScalar(bend);
  const ctrl = bend !== 0 ? mid.add(side).setZ(mid.z + 0.25) : new THREE.Vector3(a.x * 0.7 + b.x * 0.3, mid.y, mid.z + 0.12);
  return new THREE.QuadraticBezierCurve3(a, ctrl, b);
}

export function makeTwig(key: string, a: THREE.Vector3, b: THREE.Vector3, shape: TwigShape = {}): TwigView {
  const group = new THREE.Group();
  const curve = curveOf(a, b, shape.bend ?? 0);
  const radius = shape.radius ?? 0.07;
  const geo = new THREE.TubeGeometry(curve, SEGMENTS, radius, RADIAL, false);
  const mat = makeRisoMaterial({ color: BARK, halftone: 0.45, transparent: true, opacity: 1 });
  const tube = shadowed(new THREE.Mesh(geo, mat));
  group.add(tube);
  if (shape.pick) {
    const hit = hitMesh(new THREE.TubeGeometry(curve, 10, Math.max(0.22, radius * 2), 6, false));
    group.add(pickable(hit, { twig: key }));
    pickable(group, { twig: key });
  }
  const full = geo.index?.count ?? 0;
  const st = { grow: 0, fall: -1, how: "cut" as "cut" | "wither", done: null as (() => void) | null };
  geo.setDrawRange(0, 0);

  const tick = (dt: number) => {
    if (st.grow < 1) {
      st.grow = Math.min(1, st.grow + dt * 2.6);
      geo.setDrawRange(0, Math.ceil((full * st.grow) / (RADIAL * 6)) * RADIAL * 6);
    }
    if (st.fall < 0) return;
    st.fall += dt;
    const brown = st.how === "wither" ? clamp(st.fall / 0.45, 0, 1) : 1;
    mat.color.set(BARK).lerp(new THREE.Color(DEAD), brown);
    const drop = clamp((st.fall - (st.how === "wither" ? 0.45 : 0)) / 0.7, 0, 1);
    group.position.y = -drop * drop * 1.6;
    group.rotation.z = drop * 0.12;
    mat.opacity = 1 - drop;
    if (drop >= 1 && st.done) {
      const done = st.done;
      st.done = null;
      dropObject(group);
      done();
    }
  };

  return {
    key,
    group,
    setHot: (on) => {
      if (st.fall >= 0) return;
      mat.color.set(on ? HOT : BARK);
      mat.emissive.set(on ? HOT : "#000000");
      mat.emissiveIntensity = on ? 0.35 : 0;
    },
    lock: () => group.traverse((c) => (c.userData.pick = false)),
    fall: (how) =>
      new Promise<void>((resolve) => {
        Object.assign(st, { fall: 0, how, done: resolve, grow: 1 });
        geo.setDrawRange(0, full);
        mat.emissiveIntensity = 0;
        group.traverse((c) => (c.userData.pick = false));
      }),
    tick,
  };
}
