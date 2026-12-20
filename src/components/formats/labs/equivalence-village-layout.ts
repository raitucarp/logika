import * as THREE from "three";
import { flatMap, fromPairs, map, size } from "lodash-es";

const RING = 2.45;
const CLUSTER_RING = 1.85;

/** Houses spread evenly on the village ring (clockwise from the back). */
export const ringSpot = (index: number, count: number) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
  return new THREE.Vector3(Math.cos(angle) * RING, 0, Math.sin(angle) * RING);
};

/** Radius of the little circle the members of one kin group stand on. */
export const clusterRadius = (members: number) => (members <= 1 ? 0 : Math.min(0.45 + members * 0.11, 1.1));

/** Centre of kin group `k` out of `count` groups (one group sits in the middle). */
export const clusterCentre = (groupIndex: number, count: number) => {
  if (count === 1) return new THREE.Vector3(0, 0, 0);
  const angle = -Math.PI / 2 + (groupIndex * 2 * Math.PI) / count;
  return new THREE.Vector3(Math.cos(angle) * CLUSTER_RING, 0, Math.sin(angle) * CLUSTER_RING);
};

/** Where every house stands once the village gathers into its kin groups. */
export function clusterSpots(classes: string[][]): Record<string, THREE.Vector3> {
  const createClusterSpot = (members: string[], index: number) => {
    const centre = clusterCentre(index, size(classes));
    const radius = clusterRadius(size(members));
    const placeInCluster = (id: string, otherIndex: number) => {
      const angle = (otherIndex * 2 * Math.PI) / size(members) + index;
      return [id, centre.clone().add(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius))];
    };
    return map(members, placeInCluster);
  };
  return fromPairs(flatMap(classes, createClusterSpot));
}
