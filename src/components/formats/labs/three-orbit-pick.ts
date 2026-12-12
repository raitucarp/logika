import * as THREE from "three";

export interface OrbitState {
  rot: { x: number; y: number };
  drag: { active: boolean; downX: number; downY: number; lastX: number; lastY: number };
}

export const createOrbitState = (): OrbitState => ({
  rot: { x: 0.35, y: -0.6 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

interface OrbitPickOptions<T> {
  domElement: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  targets: THREE.Object3D[];
  state: OrbitState;
  readKey: (obj: THREE.Object3D) => T | null;
  onHover: (key: T | null) => void;
  onPick: (key: T) => void;
}

/**
 * Drag-to-rotate plus click-to-pick for small lab stages. Rotation is written into
 * `state.rot` (applied by the frame callback); returns a cleanup that removes the listeners.
 */
export function attachOrbitPick<T>({ domElement, camera, targets, state, readKey, onHover, onPick }: OrbitPickOptions<T>) {
  domElement.style.touchAction = "none";
  domElement.style.cursor = "grab";
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const pick = (e: PointerEvent): T | null => {
    const r = domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(targets, false)[0];
    return hit ? readKey(hit.object) : null;
  };

  const release = (e: PointerEvent) => {
    state.drag.active = false;
    try { domElement.releasePointerCapture(e.pointerId); } catch { /* pointer already released */ }
  };

  const onDown = (e: PointerEvent) => {
    state.drag = { active: true, downX: e.clientX, downY: e.clientY, lastX: e.clientX, lastY: e.clientY };
    domElement.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (state.drag.active) {
      state.rot.y += (e.clientX - state.drag.lastX) * 0.01;
      state.rot.x = Math.max(-0.7, Math.min(0.9, state.rot.x + (e.clientY - state.drag.lastY) * 0.008));
      state.drag.lastX = e.clientX;
      state.drag.lastY = e.clientY;
      domElement.style.cursor = "grabbing";
      return;
    }
    const key = pick(e);
    onHover(key);
    domElement.style.cursor = key !== null ? "pointer" : "grab";
  };
  const onUp = (e: PointerEvent) => {
    const travel = Math.hypot(e.clientX - state.drag.downX, e.clientY - state.drag.downY);
    release(e);
    const key = travel < 6 ? pick(e) : null;
    if (key !== null) onPick(key);
  };
  const onCancel = (e: PointerEvent) => {
    release(e);
    domElement.style.cursor = "grab";
  };

  const evs: [keyof HTMLElementEventMap, (e: PointerEvent) => void][] = [
    ["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onCancel],
  ];
  evs.forEach(([ev, fn]) => domElement.addEventListener(ev, fn as EventListener));
  return () => evs.forEach(([ev, fn]) => domElement.removeEventListener(ev, fn as EventListener));
}
