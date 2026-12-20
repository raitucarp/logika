import * as THREE from "three";
import { flatMap, max, reduce, tail } from "lodash-es";
import { STAND_DELTA_Z } from "./layout";
import type { Plan } from "./plan";
import type { Spot } from "./plan-measures";

/**
 * Walkway paths in the site frame. The main walkway runs along z = 0; a
 * front-row station is reached by a pier straight back, a station in a back
 * row by an alley beside the huts in front, then along its row. A batch
 * walks from the jetty (or the walkway's left end), to each station of its
 * line in turn, and on to the house or its pot.
 */

const vector = (x: number, z: number, y = 0.02) => new THREE.Vector3(x, y, z);

const readZ = ({ z }: Spot) => z;

const frontZ = ({ spots }: Plan) => max(Object.values(spots).map(readZ)) ?? 0;

/** From the walkway (z = 0) to a station's stand. */
export function stationPath(plan: Plan, id: string): THREE.Vector3[] {
  const { spots, deltaX } = plan;
  const spot = spots[id];
  if (!spot) return [vector(0, 0)];
  const standZ = spot.z + STAND_DELTA_Z;
  const alley = spot.x + deltaX / 2;
  return spot.z >= frontZ(plan) - 0.01
    ? [vector(spot.x, 0), vector(spot.x, standZ)]
    : [vector(alley, 0), vector(alley, standZ), vector(spot.x, standZ)];
}

/** Where batches wait before they leave. */
export const startPoint = ({ isTall, spine, jetty }: Plan) =>
  isTall ? vector(spine.x0, 0) : vector(jetty.x + 0.2, jetty.z - 0.1);

/** From the walkway to the end: a pot, or the Ondofolo's door. */
export function endPath(plan: Plan, pot: string | null): THREE.Vector3[] {
  const { potSpots, isTall, spine, house } = plan;
  const spot = pot ? potSpots[pot] : null;
  if (spot)
    return isTall
      ? [vector(spot.x, 0), vector(spot.x, spot.z - 0.05, 0.12)]
      : [vector(spine.x1, 0), vector(spot.x - 0.1, spot.z, 0.12)];
  return [vector(spine.x1, 0), vector(house.x - 0.1, house.z + 0.4)];
}

/** Points from one place (its own path from the walkway, reversed) to the next. */
export const legPoints = (fromPath: THREE.Vector3[], toPath: THREE.Vector3[]) => [
  ...[...fromPath].reverse(),
  ...toPath,
];

/** Every leg of a batch's journey: start → each station → end. */
export function journey(plan: Plan, route: string[], pot: string | null): THREE.Vector3[][] {
  const start = [vector(startPoint(plan).x, 0), startPoint(plan)];
  const readStationPath = (id: string) => stationPath(plan, id);
  const stops = [start, ...route.map(readStationPath), endPath(plan, pot)];
  const createLeg = (to: THREE.Vector3[], index: number) => [legPoints(stops[index], to)];
  return flatMap(tail(stops), createLeg);
}

export const pathLength = (points: THREE.Vector3[]) => {
  const accumulateDistance = (sum: number, point: THREE.Vector3, index: number) =>
    sum + point.distanceTo(points[index]);
  return reduce(tail(points), accumulateDistance, 0);
};

/** Seconds a leg takes: a calm walk, never too quick nor too slow. */
export const legSeconds = (points: THREE.Vector3[]) => Math.min(1.5, Math.max(0.6, pathLength(points) / 3.5));
