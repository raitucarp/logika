import * as THREE from "three";
import { listenToPointer } from "./pointer-listeners";

export interface OrbitState {
  rotation: { x: number; y: number };
  drag: { active: boolean; downX: number; downY: number; lastX: number; lastY: number };
}

export const createOrbitState = (): OrbitState => ({
  rotation: { x: 0.35, y: -0.6 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

interface OrbitPickOptions<Value> {
  canvasElement: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  targets: THREE.Object3D[];
  state: OrbitState;
  readKey: (object: THREE.Object3D) => Value | null;
  onHover: (key: Value | null) => void;
  onPick: (key: Value) => void;
}

/**
 * Drag-to-rotate plus click-to-pick for small lab stages. Rotation is written into
 * `state.rot` (applied by the frame callback); returns a cleanup that removes the listeners.
 */
export function attachOrbitPick<Value>({
  canvasElement,
  camera,
  targets,
  state,
  readKey,
  onHover,
  onPick,
}: OrbitPickOptions<Value>) {
  canvasElement.style.touchAction = "none";
  canvasElement.style.cursor = "grab";
  const raycaster = new THREE.Raycaster();
  const normalizedDevice = new THREE.Vector2();

  const pick = (event: PointerEvent): Value | null => {
    const bounds = canvasElement.getBoundingClientRect();
    normalizedDevice.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1
    );
    raycaster.setFromCamera(normalizedDevice, camera);
    const hit = raycaster.intersectObjects(targets, false)[0];
    return hit ? readKey(hit.object) : null;
  };

  const release = (event: PointerEvent) => {
    state.drag.active = false;
    try {
      canvasElement.releasePointerCapture(event.pointerId);
    } catch {
      /* pointer already released */
    }
  };

  const onDown = (event: PointerEvent) => {
    state.drag = {
      active: true,
      downX: event.clientX,
      downY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    canvasElement.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (state.drag.active) {
      state.rotation.y += (event.clientX - state.drag.lastX) * 0.01;
      state.rotation.x = Math.max(-0.7, Math.min(0.9, state.rotation.x + (event.clientY - state.drag.lastY) * 0.008));
      state.drag.lastX = event.clientX;
      state.drag.lastY = event.clientY;
      canvasElement.style.cursor = "grabbing";
      return;
    }
    const key = pick(event);
    onHover(key);
    canvasElement.style.cursor = key !== null ? "pointer" : "grab";
  };
  const onUp = (event: PointerEvent) => {
    const travel = Math.hypot(event.clientX - state.drag.downX, event.clientY - state.drag.downY);
    release(event);
    const key = travel < 6 ? pick(event) : null;
    if (key !== null) onPick(key);
  };
  const onCancel = (event: PointerEvent) => {
    release(event);
    canvasElement.style.cursor = "grab";
  };

  return listenToPointer(canvasElement, {
    pointerdown: onDown,
    pointermove: onMove,
    pointerup: onUp,
    pointercancel: onCancel,
  });
}
