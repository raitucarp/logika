import * as THREE from "three";
import { filter, flatMap, map, minBy, sum, zip } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { DIKE, edgesOf, type FieldFrame } from "./layout";
import { adjacent } from "./rules";
import type { Pan } from "./types";

type Route = ReturnType<typeof routeOf>;

/**
 * The raking path drawn on the field: a soga-red cord from pan to pan, and
 * a gold cord where Pak Rasyid walks the pematang from one edge pan to
 * another (out to the dike, along it, round the corner if needed, and in).
 * Each kind is one flat ribbon mesh, rebuilt when the path changes.
 */

type Side = "left" | "top";

const sidesOf = ([row, column]: Pan): Side[] => [
  ...(column === 0 ? ["left" as const] : []),
  ...(row === 0 ? ["top" as const] : []),
];

const measureSegment = ([first, second]: [THREE.Vector3 | undefined, THREE.Vector3 | undefined]) =>
  first && second ? first.distanceTo(second) : 0;
const length = (points: THREE.Vector3[]) => sum(map(zip(points.slice(0, -1), points.slice(1)), measureSegment));

/** The points Pak Rasyid walks from pan a to pan b (site frame, on the ground). */
export function routeOf(fieldFrame: FieldFrame, pan: Pan, otherPan: Pan, y = 0) {
  const at = ([row, column]: Pan) => new THREE.Vector3(fieldFrame.x(column), y, fieldFrame.z(row));
  if (adjacent(pan, otherPan)) return { isWalk: false, points: [at(pan), at(otherPan)] };
  const edges = edgesOf(fieldFrame);
  const leftDikeX = edges.left - DIKE / 2;
  const topDikeZ = edges.top - DIKE / 2;
  const onDike = ([row, column]: Pan, side: Side) =>
    side === "left"
      ? new THREE.Vector3(leftDikeX, y, fieldFrame.z(row))
      : new THREE.Vector3(fieldFrame.x(column), y, topDikeZ);
  const createOption = (side: Side) => {
    const createDikeRoute = (otherSide: Side) => [
      at(pan),
      onDike(pan, side),
      ...(side === otherSide ? [] : [new THREE.Vector3(leftDikeX, y, topDikeZ)]),
      onDike(otherPan, otherSide),
      at(otherPan),
    ];
    return map(sidesOf(otherPan), createDikeRoute);
  };
  const options = flatMap(sidesOf(pan), createOption);
  return { isWalk: true, points: minBy(options, length) ?? [at(pan), at(otherPan)] };
}

const readCoordinates = ({ x, y, z }: THREE.Vector3) => [x, y, z];

/** Flat quads (two triangles each) along a polyline, slightly overlapping at the joints. */
function ribbon(lines: THREE.Vector3[][], width: number) {
  const createQuad = (points: THREE.Vector3[]) => {
    const createSegmentQuad = ([start, end]: [THREE.Vector3 | undefined, THREE.Vector3 | undefined]) => {
      if (!start || !end || start.distanceTo(end) < 1e-4) return [];
      const point = end.clone().sub(start).normalize();
      const otherPoint = new THREE.Vector3(-point.z, 0, point.x).multiplyScalar(width / 2);
      const firstVector = start.clone().addScaledVector(point, -width / 2);
      const secondVector = end.clone().addScaledVector(point, width / 2);
      return [
        firstVector.clone().add(otherPoint),
        firstVector.clone().sub(otherPoint),
        secondVector.clone().add(otherPoint),
        secondVector.clone().add(otherPoint),
        firstVector.clone().sub(otherPoint),
        secondVector.clone().sub(otherPoint),
      ];
    };
    return flatMap(zip(points.slice(0, -1), points.slice(1)), createSegmentQuad);
  };
  const quads = flatMap(lines, createQuad);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(flatMap(quads, readCoordinates), 3));
  geometry.computeVertexNormals();
  return geometry;
}

const isNotWalk = ({ isWalk }: Route) => !isWalk;

export function createPath(palette: GamePalette, frame: FieldFrame) {
  const { soga, gold } = palette;
  const group = new THREE.Group();
  const step = new THREE.Mesh(new THREE.BufferGeometry(), makeRisoMaterial({ color: soga, halftone: 0.2 }));
  const walk = new THREE.Mesh(new THREE.BufferGeometry(), makeRisoMaterial({ color: gold, halftone: 0.2 }));
  const addPathMesh = (mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) => {
    mesh.material.side = THREE.DoubleSide;
    mesh.renderOrder = 1;
    group.add(mesh);
  };
  [step, walk].forEach(addPathMesh);
  const held = { key: "" };

  const set = (path: Pan[]) => {
    const key = JSON.stringify(path);
    if (key === held.key) return;
    held.key = key;
    const createRoute = ([first, second]: [Pan | undefined, Pan | undefined]) =>
      routeOf(frame, first ?? [0, 0], second ?? [0, 0], 0.08);
    const routes = map(zip(path.slice(0, -1), path.slice(1)), createRoute);
    step.geometry.dispose();
    walk.geometry.dispose();
    step.geometry = ribbon(map(filter(routes, isNotWalk), "points"), 0.08);
    walk.geometry = ribbon(map(filter(routes, "isWalk"), "points"), 0.07);
  };

  return { group, set };
}

export type PathCord = ReturnType<typeof createPath>;
