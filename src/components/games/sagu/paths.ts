import * as THREE from "three";
import { flatMap, max, reduce, tail } from "lodash-es";
import { STAND_DZ } from "./layout";
import type { Plan } from "./plan";

/**
 * Walkway paths in the site frame. The main walkway runs along z = 0; a
 * front-row station is reached by a pier straight back, a station in a back
 * row by an alley beside the huts in front, then along its row. A batch
 * walks from the jetty (or the walkway's left end), to each station of its
 * line in turn, and on to the house or its pot.
 */

const v = (x: number, z: number, y = 0.02) => new THREE.Vector3(x, y, z);

const frontZ = ({ spots }: Plan) => max(Object.values(spots).map(({ z }) => z)) ?? 0;

/** From the walkway (z = 0) to a station's stand. */
export function stationPath(plan: Plan, id: string): THREE.Vector3[] {
  const { spots, dx } = plan;
  const spot = spots[id];
  if (!spot) return [v(0, 0)];
  const standZ = spot.z + STAND_DZ;
  const alley = spot.x + dx / 2;
  return spot.z >= frontZ(plan) - 0.01 ? [v(spot.x, 0), v(spot.x, standZ)] : [v(alley, 0), v(alley, standZ), v(spot.x, standZ)];
}

/** Where batches wait before they leave. */
export const startPoint = ({ isTall, spine, jetty }: Plan) => (isTall ? v(spine.x0, 0) : v(jetty.x + 0.2, jetty.z - 0.1));

/** From the walkway to the end: a pot, or the Ondofolo's door. */
export function endPath(plan: Plan, pot: string | null): THREE.Vector3[] {
  const { potSpots, isTall, spine, house } = plan;
  const spot = pot ? potSpots[pot] : null;
  if (spot) return isTall ? [v(spot.x, 0), v(spot.x, spot.z - 0.05, 0.12)] : [v(spine.x1, 0), v(spot.x - 0.1, spot.z, 0.12)];
  return [v(spine.x1, 0), v(house.x - 0.1, house.z + 0.4)];
}

/** Points from one place (its own path from the walkway, reversed) to the next. */
export const legPoints = (fromPath: THREE.Vector3[], toPath: THREE.Vector3[]) => [...[...fromPath].reverse(), ...toPath];

/** Every leg of a batch's journey: start → each station → end. */
export function journey(plan: Plan, route: string[], pot: string | null): THREE.Vector3[][] {
  const start = [v(startPoint(plan).x, 0), startPoint(plan)];
  const stops = [start, ...route.map((id) => stationPath(plan, id)), endPath(plan, pot)];
  return flatMap(tail(stops), (to, index) => [legPoints(stops[index], to)]);
}

export const pathLength = (pts: THREE.Vector3[]) =>
  reduce(tail(pts), (sum, point, index) => sum + point.distanceTo(pts[index]), 0);

/** Seconds a leg takes: a calm walk, never too quick nor too slow. */
export const legSeconds = (pts: THREE.Vector3[]) => Math.min(1.5, Math.max(0.6, pathLength(pts) / 3.5));
