import * as THREE from "three";
import type { TileCoordinate } from "./types";

/** True isometric view direction: equal angles to all three axes. */
const ISOMETRIC_DIRECTION = new THREE.Vector3(1, 1, 1).normalize();
const CAMERA_DISTANCE = 60;
/** Below this aspect ratio (portrait screens) the board's width decides the zoom instead of its height. */
const NARROW_ASPECT = 1.1;
const NARROW_WIDTH_FACTOR = 1.25;

interface StageView {
  center: TileCoordinate;
  halfHeight: number;
}

/** Orthographic camera at the isometric angle that keeps the requested view inside `container`. */
export function createStageCamera(container: HTMLElement, renderer: THREE.WebGLRenderer) {
  const camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);
  const view: StageView = { center: { x: 0, z: 0 }, halfHeight: 7 };

  const fitCamera = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    const { center, halfHeight } = view;
    const aspect = width / height;
    const isNarrow = aspect < NARROW_ASPECT;
    const top = isNarrow ? (halfHeight * NARROW_WIDTH_FACTOR) / aspect : halfHeight;
    const right = top * aspect;
    Object.assign(camera, { left: -right, right, top, bottom: -top });
    const target = new THREE.Vector3(center.x, 0, center.z);
    camera.position.copy(target).addScaledVector(ISOMETRIC_DIRECTION, CAMERA_DISTANCE);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  };

  const setView = (center: TileCoordinate, halfHeight: number) => {
    Object.assign(view, { center, halfHeight });
    fitCamera();
  };

  return { camera, fitCamera, setView };
}
