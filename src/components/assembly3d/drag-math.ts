import * as THREE from "three";
import { find, map } from "lodash-es";
import type { InteractivePartSpec, StageSize } from "./types";

export const CLICK_MAX_TRAVEL_PX = 6;
export const SNAP_HINT_DIST = 0.72;
export const ASSEMBLE_SNAP_DIST = 1.15;
export const DISASSEMBLE_DIST = 1.35;

/** What picking and dragging share: the pointer's ray and the plane a held part slides on. */
export interface PointerRig {
  readonly domElement: HTMLElement;
  readonly camera: THREE.Camera;
  readonly raycaster: THREE.Raycaster;
  readonly pointerNdc: THREE.Vector2;
  readonly dragPlane: THREE.Plane;
  readonly dragOffset: THREE.Vector3;
  readonly intersectPoint: THREE.Vector3;
}

export interface PartHit {
  readonly part: InteractivePartSpec;
  readonly object: THREE.Object3D;
}

export const createPointerRig = (domElement: HTMLElement, camera: THREE.Camera): PointerRig => {
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const dragOffset = new THREE.Vector3();
  const intersectPoint = new THREE.Vector3();
  return { domElement, camera, raycaster, pointerNdc, dragPlane, dragOffset, intersectPoint };
};

/** Points the ray through the pointer. */
function aimAtPointer({ domElement, camera, raycaster, pointerNdc }: PointerRig, { clientX, clientY }: PointerEvent) {
  const { left, top, width, height } = domElement.getBoundingClientRect();
  const ndcX = ((clientX - left) / width) * 2 - 1;
  const ndcY = -((clientY - top) / height) * 2 + 1;
  pointerNdc.set(ndcX, ndcY);
  raycaster.setFromCamera(pointerNdc, camera);
}

export function pickPartHit(
  pointerRig: PointerRig,
  event: PointerEvent,
  parts: readonly InteractivePartSpec[]
): PartHit | null {
  aimAtPointer(pointerRig, event);
  const partGroups = map(parts, "group");
  const [nearestHit] = pointerRig.raycaster.intersectObjects(partGroups, true);
  if (!nearestHit) return null;
  const { object } = nearestHit;
  const { stepNumber }: { stepNumber?: number } = object.userData;
  const part = stepNumber === undefined ? undefined : find(parts, { stepNumber });
  return part ? { part, object } : null;
}

/** Lays the drag plane through the grabbed part, facing the camera, and notes where on it the pointer took hold. */
export function beginPartDragPlane(pointerRig: PointerRig, event: PointerEvent, grabbedGroup: THREE.Group) {
  const { camera, raycaster, dragPlane, dragOffset, intersectPoint } = pointerRig;
  const worldPosition = grabbedGroup.getWorldPosition(new THREE.Vector3());
  const cameraDirection = camera.getWorldDirection(new THREE.Vector3());
  const planeNormal = cameraDirection.negate();
  dragPlane.setFromNormalAndCoplanarPoint(planeNormal, worldPosition);
  aimAtPointer(pointerRig, event);
  const isPlaneHit = raycaster.ray.intersectPlane(dragPlane, intersectPoint) !== null;
  if (isPlaneHit) dragOffset.copy(worldPosition).sub(intersectPoint);
}

export function projectDragToLocal(pointerRig: PointerRig, event: PointerEvent, root: THREE.Group): THREE.Vector3 | null {
  const { raycaster, dragPlane, dragOffset, intersectPoint } = pointerRig;
  aimAtPointer(pointerRig, event);
  if (!raycaster.ray.intersectPlane(dragPlane, intersectPoint)) return null;
  const draggedWorldPosition = intersectPoint.clone().add(dragOffset);
  return root.worldToLocal(draggedWorldPosition);
}

/** An assembled part only comes loose by its handle; a loose one by any of its pieces. */
export function shouldCapturePartDrag({ userData }: THREE.Object3D, isAssembled: boolean): boolean {
  const { isPartHandle = false }: { isPartHandle?: boolean } = userData;
  return !isAssembled || isPartHandle;
}

export type ReleaseAction = "click-toggle" | "assemble-snap" | "disassemble" | "none";

interface PointerRelease {
  readonly moveDistance: number;
  readonly distanceFromAssembled: number;
  readonly isAssembled: boolean;
  readonly hasDraggedPart: boolean;
  readonly wasOrbiting: boolean;
}

export function evaluatePointerRelease(pointerRelease: PointerRelease): ReleaseAction {
  const { moveDistance, distanceFromAssembled, isAssembled, hasDraggedPart, wasOrbiting } = pointerRelease;
  if (moveDistance < CLICK_MAX_TRAVEL_PX) return "click-toggle";
  if (wasOrbiting || !hasDraggedPart) return "none";
  if (!isAssembled && distanceFromAssembled < ASSEMBLE_SNAP_DIST) return "assemble-snap";
  if (isAssembled && distanceFromAssembled > DISASSEMBLE_DIST) return "disassemble";
  return "none";
}

interface CanvasResizeOptions {
  readonly mountElement: HTMLDivElement;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly getSize: () => StageSize;
}

export function attachCanvasResize({ mountElement, camera, renderer, getSize }: CanvasResizeOptions) {
  const fitCanvas = () => {
    const { width, height } = getSize();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };
  const resizeObserver = new ResizeObserver(fitCanvas);
  resizeObserver.observe(mountElement);
  return resizeObserver;
}
