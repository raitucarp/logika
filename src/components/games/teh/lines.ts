import * as THREE from "three";
import { flatMap, floor, forEach, map, range, times } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { posOf } from "./plan";
import { span, stepOf } from "./rails";
import type { Pair, Spec } from "./types";

/**
 * Light lines laid over the slope: the sight line of the aimed bush (gold
 * dashes through the factory across the whole window, both ways, since
 * every bush on it has the same strength), pulsing rings under the bushes on
 * that line, and for a range order the two bound lines (short blue dashes
 * for the weakest allowed strength, long red dashes for the strongest).
 */

const CAP = 160;
const RINGS = 18;

function dashes(color: string, len: number, width: number) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(len, 0.02, width), mat, CAP);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

/** Dash centres (distance from the factory, with side sign) along a line inside the window. */
function dashPlaces(spec: Spec, line: Pair, gap: number) {
  return flatMap([1, -1] as const, (sign) => {
    const len = span(spec, line, sign, 0.6) * stepOf(line).length();
    return map(range(0.5, Math.max(0.5, len), gap), (d) => d * sign);
  }).slice(0, CAP);
}

export function buildLines(spec: Spec, palette: GamePalette) {
  const group = new THREE.Group();
  const sight = dashes(palette.gold, 0.2, 0.07);
  const lo = dashes(palette.nila, 0.1, 0.06);
  const hi = dashes(palette.soga, 0.32, 0.06);
  const rings = times(RINGS, () => {
    const r = makeMarker(palette.gold, 0.42);
    r.visible = false;
    return r;
  });
  addAll(group, sight, lo, hi, ...rings);

  const lay = (mesh: THREE.InstancedMesh, line: Pair | null, gap: number) => {
    if (!line) {
      mesh.count = 0;
      return;
    }
    const step = stepOf(line);
    const u = step.clone().normalize();
    const rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-u.z, u.x));
    const places = dashPlaces(spec, line, gap);
    places.forEach((d, i) => mesh.setMatrixAt(i, new THREE.Matrix4().compose(u.clone().multiplyScalar(d).setY(0.07), rot, new THREE.Vector3(1, 1, 1))));
    mesh.count = places.length;
    mesh.instanceMatrix.needsUpdate = true;
  };

  /** The gold sight line through the aimed bush, and rings under the given bushes. */
  const aim = (line: Pair | null, marked: Pair[]) => {
    lay(sight, line, 0.34);
    forEach(rings, (r, i) => {
      const p = marked[i];
      r.visible = !!p;
      if (p) r.position.set(posOf(p).x, 0.03, posOf(p).z);
    });
  };

  /** The two bound lines of a range order (or none). */
  const bounds = (b: { lo: Pair; hi: Pair } | null) => {
    lay(lo, b?.lo ?? null, 0.2);
    lay(hi, b?.hi ?? null, 0.5);
  };

  /** Where a bound's tag sits: on its line on the upper slope, `share` of the way to the window edge. */
  const tagAt = (line: Pair, share: number) => {
    const t = floor(span(spec, line, 1, 0) * share * 10) / 10;
    const s = stepOf(line).multiplyScalar(Math.max(0.6, t));
    return { x: s.x, z: s.z };
  };

  return { group, aim, bounds, tagAt };
}

export type Lines = ReturnType<typeof buildLines>;
