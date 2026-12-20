import * as THREE from "three";
import { flatMap, floor, forEach, map, range, times } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { positionOf } from "./plan";
import { span, stepOf } from "./rails";
import type { Pair, Specification } from "./types";

type Sign = 1 | -1;

/**
 * Light lines laid over the slope: the sight line of the aimed bush (gold
 * dashes through the factory across the whole window, both ways, since
 * every bush on it has the same strength), pulsing rings under the bushes on
 * that line, and for a range order the two bound lines (short blue dashes
 * for the weakest allowed strength, long red dashes for the strongest).
 */

const CAP = 160;
const RINGS = 18;

function dashes(color: string, length: number, width: number) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(length, 0.02, width), material, CAP);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

/** Dash centres (distance from the factory, with side sign) along a line inside the window. */
function dashPlaces(specification: Specification, line: Pair, gap: number) {
  const createDashPlace = (sign: Sign) => {
    const length = span(specification, line, sign, 0.6) * stepOf(line).length();
    const toSignedDistance = (index: number) => index * sign;
    return map(range(0.5, Math.max(0.5, length), gap), toSignedDistance);
  };
  return flatMap([1, -1] as const, createDashPlace).slice(0, CAP);
}

interface BoundLines {
  readonly low: Pair;
  readonly high: Pair;
}

export function buildLines(specification: Specification, palette: GamePalette) {
  const { gold, nila, soga } = palette;
  const group = new THREE.Group();
  const sight = dashes(gold, 0.2, 0.07);
  const currentMesh = dashes(nila, 0.1, 0.06);
  const otherMesh = dashes(soga, 0.32, 0.06);
  const createRing = () => {
    const marker = makeMarker(gold, 0.42);
    marker.visible = false;
    return marker;
  };
  const rings = times(RINGS, createRing);
  addAll(group, sight, currentMesh, otherMesh, ...rings);

  const lay = (mesh: THREE.InstancedMesh, line: Pair | null, gap: number) => {
    if (!line) {
      mesh.count = 0;
      return;
    }
    const step = stepOf(line);
    const point = step.clone().normalize();
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-point.z, point.x));
    const places = dashPlaces(specification, line, gap);
    const placeDash = (place: number, index: number) =>
      mesh.setMatrixAt(
        index,
        new THREE.Matrix4().compose(
          point.clone().multiplyScalar(place).setY(0.07),
          rotation,
          new THREE.Vector3(1, 1, 1)
        )
      );
    places.forEach(placeDash);
    mesh.count = places.length;
    mesh.instanceMatrix.needsUpdate = true;
  };

  /** The gold sight line through the aimed bush, and rings under the given bushes. */
  const aim = (line: Pair | null, marked: Pair[]) => {
    lay(sight, line, 0.34);
    const placeRing = (ring: THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>, index: number) => {
      const pair = marked[index];
      ring.visible = !!pair;
      if (pair) ring.position.set(positionOf(pair).x, 0.03, positionOf(pair).z);
    };
    forEach(rings, placeRing);
  };

  /** The two bound lines of a range order (or none). */
  const bounds = (boundLines: BoundLines | null) => {
    lay(currentMesh, boundLines?.low ?? null, 0.2);
    lay(otherMesh, boundLines?.high ?? null, 0.5);
  };

  /** Where a bound's tag sits: on its line on the upper slope, `share` of the way to the window edge. */
  const tagAt = (line: Pair, share: number) => {
    const stepsAlong = floor(span(specification, line, 1, 0) * share * 10) / 10;
    const point = stepOf(line).multiplyScalar(Math.max(0.6, stepsAlong));
    return { x: point.x, z: point.z };
  };

  return { group, aim, bounds, tagAt };
}

export type Lines = ReturnType<typeof buildLines>;
