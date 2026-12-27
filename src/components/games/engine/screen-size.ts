import * as THREE from "three";
import { filter, flatMap, map, max, min, reduce } from "lodash-es";
import { hitTubeRadius } from "./hit-tube";
import type { CanvasBounds } from "./touch-reach";

/** A box corner as shares of the box size, measured from its low corner. */
type CornerShare = readonly [number, number, number];

/** The eight corners of a box. */
const CORNER_SHARES: readonly CornerShare[] = [
  [0, 0, 0],
  [0, 0, 1],
  [0, 1, 0],
  [0, 1, 1],
  [1, 0, 0],
  [1, 0, 1],
  [1, 1, 0],
  [1, 1, 1],
];

/**
 * The shown meshes of a target. Hidden parts (a hover ring waiting for the
 * pointer) and sprites (name labels, larger than the thing they name) would
 * make a small target look large, so neither counts.
 */
const shownMeshes = (node: THREE.Object3D): THREE.Mesh[] => {
  if (!node.visible) return [];
  const own = node instanceof THREE.Mesh ? [node] : [];
  return [...own, ...flatMap(node.children, shownMeshes)];
};

const worldBoxOf = ({ geometry, matrixWorld }: THREE.Mesh) => {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  return (geometry.boundingBox ?? new THREE.Box3()).clone().applyMatrix4(matrixWorld);
};

const joinBoxes = (joined: THREE.Box3, box: THREE.Box3) => joined.union(box);

/** The length in CSS px of a world step taken from a point, as drawn on the canvas. */
const screenLength = (camera: THREE.Camera, bounds: CanvasBounds, point: THREE.Vector3, step: THREE.Vector3) => {
  const start = point.clone().project(camera);
  const end = point.clone().add(step).project(camera);
  const across = ((end.x - start.x) / 2) * bounds.width;
  const down = ((end.y - start.y) / 2) * bounds.height;
  return Math.hypot(across, down);
};

/** The smaller side of a box as drawn on the canvas. */
const boxSmallerSide = (box: THREE.Box3, camera: THREE.Camera, bounds: CanvasBounds) => {
  const size = box.getSize(new THREE.Vector3());
  const projectCorner = ([shareX, shareY, shareZ]: CornerShare) =>
    new THREE.Vector3(shareX, shareY, shareZ).multiply(size).add(box.min).project(camera);
  const corners = map(CORNER_SHARES, projectCorner);
  const toScreenLeft = ({ x }: THREE.Vector3) => ((x + 1) / 2) * bounds.width;
  const toScreenTop = ({ y }: THREE.Vector3) => ((1 - y) / 2) * bounds.height;
  const horizontalPositions = map(corners, toScreenLeft);
  const verticalPositions = map(corners, toScreenTop);
  const width = (max(horizontalPositions) ?? 0) - (min(horizontalPositions) ?? 0);
  const height = (max(verticalPositions) ?? 0) - (min(verticalPositions) ?? 0);
  return Math.min(width, height);
};

/**
 * How thick a hit tube is drawn: its diameter, scaled with the mesh, stepped
 * along the screen's up direction. The camera is orthographic, so the point
 * the step is taken from does not change the length.
 */
const tubeThicknessOn = (camera: THREE.Camera, bounds: CanvasBounds) => {
  const screenUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
  const tubeThickness = (tube: THREE.Mesh) => {
    const scale = tube.getWorldScale(new THREE.Vector3());
    const diameter = 2 * (hitTubeRadius(tube) ?? 0) * Math.max(scale.x, scale.y, scale.z);
    const centre = worldBoxOf(tube).getCenter(new THREE.Vector3());
    return screenLength(camera, bounds, centre, screenUp.clone().multiplyScalar(diameter));
  };
  return tubeThickness;
};

const isHitTube = (mesh: THREE.Mesh) => hitTubeRadius(mesh) !== undefined;

/**
 * The smaller side, in CSS px, of a target as drawn on the canvas: the touch
 * floor reaches only targets under 44 px on this side. A thin curve with a hit
 * tube is judged by the tube's thickness, since a long diagonal ribbon fills a
 * large box while staying thin. Measured once per pick, only for a target the
 * floor is about to take.
 */
export function screenSmallerSide(target: THREE.Object3D, camera: THREE.Camera, bounds: CanvasBounds): number {
  target.updateWorldMatrix(true, true);
  const meshes = shownMeshes(target);
  const tubes = filter(meshes, isHitTube);
  if (tubes.length) return max(map(tubes, tubeThicknessOn(camera, bounds))) ?? 0;
  const box = reduce(map(meshes, worldBoxOf), joinBoxes, new THREE.Box3());
  return box.isEmpty() ? 0 : boxSmallerSide(box, camera, bounds);
}
