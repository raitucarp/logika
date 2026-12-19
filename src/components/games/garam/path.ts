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
export function routeOf(fieldFrame: FieldFrame, pan: Pan, otherPan: Pan, y = 0) {
  const at = ([n, m]: Pan) => new THREE.Vector3(fieldFrame.x(m), y, fieldFrame.z(n));
  if (adjacent(pan, otherPan)) return { isWalk: false, points: [at(pan), at(otherPan)] };
  const edges = edgesOf(fieldFrame);
  const L = edges.left - DIKE / 2;
  const T = edges.top - DIKE / 2;
  const onDike = ([n, m]: Pan, side: Side) => (side === "left" ? new THREE.Vector3(L, y, fieldFrame.z(n)) : new THREE.Vector3(fieldFrame.x(m), y, T));
  const options = flatMap(sidesOf(pan), (side) =>
    map(sidesOf(otherPan), (otherSide) => [at(pan), onDike(pan, side), ...(side === otherSide ? [] : [new THREE.Vector3(L, y, T)]), onDike(otherPan, otherSide), at(otherPan)])
  );
  return { isWalk: true, points: minBy(options, length) ?? [at(pan), at(otherPan)] };
}

/** Flat quads (two triangles each) along a polyline, slightly overlapping at the joints. */
function ribbon(lines: THREE.Vector3[][], width: number) {
  const quads = flatMap(lines, (pts) =>
    flatMap(zip(pts.slice(0, -1), pts.slice(1)), ([p, q]) => {
      if (!p || !q || p.distanceTo(q) < 1e-4) return [];
      const point = q.clone().sub(p).normalize();
      const otherPoint = new THREE.Vector3(-point.z, 0, point.x).multiplyScalar(width / 2);
      const a = p.clone().addScaledVector(point, -width / 2);
      const b = q.clone().addScaledVector(point, width / 2);
      return [a.clone().add(otherPoint), a.clone().sub(otherPoint), b.clone().add(otherPoint), b.clone().add(otherPoint), a.clone().sub(otherPoint), b.clone().sub(otherPoint)];
    })
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(flatMap(quads, ({ x, y, z }) => [x, y, z]), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function createPath(palette: GamePalette, frame: FieldFrame) {
  const { soga, gold } = palette;
  const group = new THREE.Group();
  const step = new THREE.Mesh(new THREE.BufferGeometry(), makeRisoMaterial({ color: soga, halftone: 0.2 }));
  const walk = new THREE.Mesh(new THREE.BufferGeometry(), makeRisoMaterial({ color: gold, halftone: 0.2 }));
  [step, walk].forEach((mesh) => {
    mesh.material.side = THREE.DoubleSide;
    mesh.renderOrder = 1;
    group.add(mesh);
  });
  const held = { key: "" };

  const set = (path: Pan[]) => {
    const key = JSON.stringify(path);
    if (key === held.key) return;
    held.key = key;
    const routes = map(zip(path.slice(0, -1), path.slice(1)), ([a, b]) => routeOf(frame, a ?? [0, 0], b ?? [0, 0], 0.08));
    step.geometry.dispose();
    walk.geometry.dispose();
    step.geometry = ribbon(map(filter(routes, ({ isWalk }) => !isWalk), "points"), 0.08);
    walk.geometry = ribbon(map(filter(routes, "isWalk"), "points"), 0.07);
  };

  return { group, set };
}

export type PathCord = ReturnType<typeof createPath>;
