import * as THREE from "three";
import type { InteractivePartSpec } from "./types";

export const CLICK_MAX_TRAVEL_PX = 6;
export const SNAP_HINT_DIST = 0.72;
export const ASSEMBLE_SNAP_DIST = 1.15;
export const DISASSEMBLE_DIST = 1.35;

export function updatePointerNdc(
  e: PointerEvent,
  domElement: HTMLElement,
  outNdc: THREE.Vector2
) {
  const r = domElement.getBoundingClientRect();
  outNdc.set(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -((e.clientY - r.top) / r.height) * 2 + 1
  );
}

export function pickPartHit(
  e: PointerEvent,
  domElement: HTMLElement,
  pointerNdc: THREE.Vector2,
  raycaster: THREE.Raycaster,
  camera: THREE.Camera,
  parts: InteractivePartSpec[]
): { part: InteractivePartSpec; object: THREE.Object3D } | null {
  updatePointerNdc(e, domElement, pointerNdc);
  raycaster.setFromCamera(pointerNdc, camera);
  const first = raycaster.intersectObjects(parts.map((p) => p.group), true)[0];
  const stepNum = first?.object.userData.stepNumber as number | undefined;
  const part = stepNum === undefined ? null : (parts.find((p) => p.stepNumber === stepNum) ?? null);
  return part && first ? { part, object: first.object } : null;
}

export function beginPartDragPlane(
  hitGroup: THREE.Group,
  camera: THREE.Camera,
  raycaster: THREE.Raycaster,
  pointerNdc: THREE.Vector2,
  dragPlane: THREE.Plane,
  dragOffset: THREE.Vector3,
  intersectPt: THREE.Vector3
) {
  const worldPos = hitGroup.getWorldPosition(new THREE.Vector3());
  const camDir = camera.getWorldDirection(new THREE.Vector3());
  dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), worldPos);
  raycaster.setFromCamera(pointerNdc, camera);
  if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
    dragOffset.copy(worldPos).sub(intersectPt);
  }
}

export function projectDragToLocal(
  raycaster: THREE.Raycaster,
  pointerNdc: THREE.Vector2,
  camera: THREE.Camera,
  dragPlane: THREE.Plane,
  dragOffset: THREE.Vector3,
  root: THREE.Group,
  intersectPt: THREE.Vector3
): THREE.Vector3 | null {
  raycaster.setFromCamera(pointerNdc, camera);
  if (!raycaster.ray.intersectPlane(dragPlane, intersectPt)) return null;
  return root.worldToLocal(intersectPt.clone().add(dragOffset));
}

export function shouldCapturePartDrag(
  hitObject: THREE.Object3D,
  isAssembled: boolean
): boolean {
  if (!isAssembled) return true;
  return Boolean(hitObject.userData.isPartHandle);
}

export type ReleaseAction = "click-toggle" | "assemble-snap" | "disassemble" | "none";

export function evaluatePointerRelease(params: {
  moveDist: number;
  isAssembled: boolean;
  distFromAssembled: number;
  hasDraggedPart: boolean;
  wasOrbiting: boolean;
}): ReleaseAction {
  const { moveDist, isAssembled, distFromAssembled, hasDraggedPart, wasOrbiting } = params;
  if (moveDist < CLICK_MAX_TRAVEL_PX) return "click-toggle";
  if (wasOrbiting || !hasDraggedPart) return "none";
  if (!isAssembled && distFromAssembled < ASSEMBLE_SNAP_DIST) return "assemble-snap";
  if (isAssembled && distFromAssembled > DISASSEMBLE_DIST) return "disassemble";
  return "none";
}

export function attachCanvasResize(
  el: HTMLDivElement,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  getSize: () => { w: number; h: number }
) {
  const ro = new ResizeObserver(() => {
    const next = getSize();
    camera.aspect = next.w / next.h;
    camera.updateProjectionMatrix();
    renderer.setSize(next.w, next.h);
  });
  ro.observe(el);
  return ro;
}
