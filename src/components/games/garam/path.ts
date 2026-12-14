import * as THREE from "three";
import { filter, flatMap, map, minBy, sum, zip } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { DIKE, edgesOf, type FieldFrame } from "./layout";
import { adjacent } from "./rules";
import type { Pan } from "./types";

/**
 * The raking path drawn on the field: a soga-red cord from pan to pan, and
 * a gold cord where Pak Rasyid walks the pematang from one edge pan to
 * another (out to the dike, along it, round the corner if needed, and in).
 * Each kind is one flat ribbon mesh, rebuilt when the path changes.
 */

type Side = "left" | "top";

const sidesOf = ([n, m]: Pan): Side[] => [...(m === 0 ? ["left" as const] : []), ...(n === 0 ? ["top" as const] : [])];
const length = (pts: THREE.Vector3[]) => sum(map(zip(pts.slice(0, -1), pts.slice(1)), ([a, b]) => (a && b ? a.distanceTo(b) : 0)));

/** The points Pak Rasyid walks from pan a to pan b (site frame, on the ground). */
export function routeOf(f: FieldFrame, a: Pan, b: Pan, y = 0) {
  const at = ([n, m]: Pan) => new THREE.Vector3(f.x(m), y, f.z(n));
  if (adjacent(a, b)) return { walk: false, points: [at(a), at(b)] };
  const e = edgesOf(f);
  const L = e.left - DIKE / 2;
  const T = e.top - DIKE / 2;
  const onDike = ([n, m]: Pan, s: Side) => (s === "left" ? new THREE.Vector3(L, y, f.z(n)) : new THREE.Vector3(f.x(m), y, T));
  const options = flatMap(sidesOf(a), (sa) =>
    map(sidesOf(b), (sb) => [at(a), onDike(a, sa), ...(sa === sb ? [] : [new THREE.Vector3(L, y, T)]), onDike(b, sb), at(b)])
  );
  return { walk: true, points: minBy(options, length) ?? [at(a), at(b)] };
}

/** Flat quads (two triangles each) along a polyline, slightly overlapping at the joints. */
function ribbon(lines: THREE.Vector3[][], width: number) {
  const quads = flatMap(lines, (pts) =>
    flatMap(zip(pts.slice(0, -1), pts.slice(1)), ([p, q]) => {
      if (!p || !q || p.distanceTo(q) < 1e-4) return [];
      const d = q.clone().sub(p).normalize();
      const n = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(width / 2);
      const a = p.clone().addScaledVector(d, -width / 2);
      const b = q.clone().addScaledVector(d, width / 2);
      return [a.clone().add(n), a.clone().sub(n), b.clone().add(n), b.clone().add(n), a.clone().sub(n), b.clone().sub(n)];
    })
  );
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(flatMap(quads, (v) => [v.x, v.y, v.z]), 3));
  geo.computeVertexNormals();
  return geo;
}

export function createPath(palette: GamePalette, frame: FieldFrame) {
  const group = new THREE.Group();
  const step = new THREE.Mesh(new THREE.BufferGeometry(), makeRisoMaterial({ color: palette.soga, halftone: 0.2 }));
  const walk = new THREE.Mesh(new THREE.BufferGeometry(), makeRisoMaterial({ color: palette.gold, halftone: 0.2 }));
  [step, walk].forEach((m) => {
    (m.material as THREE.Material).side = THREE.DoubleSide;
    m.renderOrder = 1;
    group.add(m);
  });
  const held = { key: "" };

  const set = (path: Pan[]) => {
    const key = JSON.stringify(path);
    if (key === held.key) return;
    held.key = key;
    const routes = map(zip(path.slice(0, -1), path.slice(1)), ([a, b]) => routeOf(frame, a ?? [0, 0], b ?? [0, 0], 0.08));
    step.geometry.dispose();
    walk.geometry.dispose();
    step.geometry = ribbon(map(filter(routes, (r) => !r.walk), "points"), 0.08);
    walk.geometry = ribbon(map(filter(routes, "walk"), "points"), 0.07);
  };

  return { group, set };
}

export type PathCord = ReturnType<typeof createPath>;
