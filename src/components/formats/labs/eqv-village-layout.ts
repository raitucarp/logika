import * as THREE from "three";
import { flatMap, fromPairs, map, size } from "lodash-es";

const RING = 2.45;
const CLUSTER_RING = 1.85;

/** Houses spread evenly on the village ring (clockwise from the back). */
export const ringSpot = (i: number, count: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / count;
  return new THREE.Vector3(Math.cos(a) * RING, 0, Math.sin(a) * RING);
};

/** Radius of the little circle the members of one kin group stand on. */
export const clusterRadius = (members: number) => (members <= 1 ? 0 : Math.min(0.45 + members * 0.11, 1.1));

/** Centre of kin group `k` out of `count` groups (one group sits in the middle). */
export const clusterCentre = (k: number, count: number) => {
  if (count === 1) return new THREE.Vector3(0, 0, 0);
  const a = -Math.PI / 2 + (k * 2 * Math.PI) / count;
  return new THREE.Vector3(Math.cos(a) * CLUSTER_RING, 0, Math.sin(a) * CLUSTER_RING);
};

/** Where every house stands once the village gathers into its kin groups. */
export function clusterSpots(classes: string[][]): Record<string, THREE.Vector3> {
  return fromPairs(
    flatMap(classes, (members, k) => {
      const centre = clusterCentre(k, size(classes));
      const r = clusterRadius(size(members));
      return map(members, (id, j) => {
        const a = (j * 2 * Math.PI) / size(members) + k;
        return [id, centre.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))];
      });
    })
  );
}
