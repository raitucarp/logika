import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { InteractivePartSpec, SharedPBRPack } from "./types";
import { startAssemblyLoop } from "./animate-loop";
import {
  SNAP_HINT_DIST, attachCanvasResize, beginPartDragPlane, evaluatePointerRelease,
  pickPartHit, projectDragToLocal, shouldCapturePartDrag, updatePointerNdc,
} from "./drag-math";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const hud = assembly3dCopy.hud;

interface ControllerOptions {
  el: HTMLDivElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  root: THREE.Group;
  parts: InteractivePartSpec[];
  pbr: SharedPBRPack;
  getSize: () => { w: number; h: number };
  burst: { geo: THREE.BufferGeometry; mat: THREE.PointsMaterial; vel: THREE.Vector3[]; count: number };
  checkedRef: React.MutableRefObject<number[]>;
  onToggleRef: React.MutableRefObject<((stepNumber: number) => void) | undefined>;
  autoSpinRef: React.MutableRefObject<boolean>;
  setHudText: (text: string) => void;
  setHoldingLabel: (label: string | null) => void;
  setSnapBanner: (banner: string | null) => void;
}

export function attachAssemblyController(opts: ControllerOptions) {
  const { el, camera, renderer, controls, root, parts, getSize } = opts;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const dragOffset = new THREE.Vector3();
  const intersectPt = new THREE.Vector3();
  let hoveredPart: InteractivePartSpec | null = null;
  let draggedPart: InteractivePartSpec | null = null;
  let downPart: InteractivePartSpec | null = null;
  let downPos = { x: 0, y: 0 };
  let bannerTimer: ReturnType<typeof setTimeout> | null = null;

  const loop = startAssemblyLoop({ ...opts, getDragged: () => draggedPart, getHovered: () => hoveredPart });
  const pickHit = (e: PointerEvent) => pickPartHit(e, renderer.domElement, pointerNdc, raycaster, camera, parts);

  function onPointerMove(e: PointerEvent) {
    if (draggedPart) {
      updatePointerNdc(e, renderer.domElement, pointerNdc);
      const localPos = projectDragToLocal(raycaster, pointerNdc, camera, dragPlane, dragOffset, root, intersectPt);
      if (!localPos) return;
      draggedPart.group.position.copy(localPos);
      const dist = draggedPart.group.position.distanceTo(draggedPart.assembledPos);
      const done = opts.checkedRef.current.includes(draggedPart.stepNumber);
      opts.setHudText(
        done ? `${hud.dragDisassemblePrefix}${draggedPart.label}${hud.dragDisassembleSuffix}`
          : dist < SNAP_HINT_DIST ? `${hud.dragReleasePrefix}${draggedPart.label}${hud.dragReleaseSuffix}`
          : `${hud.dragTowardPrefix}${draggedPart.label}${hud.dragTowardSuffix}`
      );
      return;
    }
    const hit = pickHit(e);
    hoveredPart = hit?.part ?? null;
    if (!hoveredPart) {
      renderer.domElement.style.cursor = "default";
      opts.setHudText(hud.canvasHint);
      return;
    }
    const done = opts.checkedRef.current.includes(hoveredPart.stepNumber);
    renderer.domElement.style.cursor = done && !hit?.object.userData.isPartHandle ? "pointer" : "grab";
    opts.setHudText(
      done ? `${hud.hoverAssembledPrefix}${hoveredPart.label}${hud.hoverAssembledSuffix}`
        : `${hud.hoverPendingPrefix}${hoveredPart.label}${hud.hoverPendingSuffix}`
    );
  }

  function onPointerDown(e: PointerEvent) {
    downPos = { x: e.clientX, y: e.clientY };
    const hit = pickHit(e);
    downPart = hit?.part ?? null;
    if (!hit || !shouldCapturePartDrag(hit.object, opts.checkedRef.current.includes(hit.part.stepNumber))) return;
    draggedPart = hit.part;
    controls.enabled = false;
    renderer.domElement.style.cursor = "grabbing";
    renderer.domElement.setPointerCapture(e.pointerId);
    opts.setHoldingLabel(hit.part.label);
    updatePointerNdc(e, renderer.domElement, pointerNdc);
    beginPartDragPlane(hit.part.group, camera, raycaster, pointerNdc, dragPlane, dragOffset, intersectPt);
  }

  function onPointerUp(e: PointerEvent) {
    const part = draggedPart ?? downPart;
    const hasDraggedPart = draggedPart !== null;
    const wasOrbiting = controls.enabled;
    draggedPart = null;
    downPart = null;
    controls.enabled = true;
    opts.setHoldingLabel(null);
    if (hasDraggedPart) {
      renderer.domElement.style.cursor = "grab";
      try { renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    }
    if (!part) return;
    const moveDist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    const isAssembled = opts.checkedRef.current.includes(part.stepNumber);
    const action = evaluatePointerRelease({
      moveDist, isAssembled, distFromAssembled: part.group.position.distanceTo(part.assembledPos), hasDraggedPart, wasOrbiting,
    });
    if (action === "click-toggle" || action === "assemble-snap") {
      opts.onToggleRef.current?.(part.stepNumber);
      if (!isAssembled) {
        loop.triggerBurst(part.assembledPos);
        opts.setSnapBanner(`${hud.snapPrefix}${part.label}${action === "click-toggle" ? hud.snapClickSuffix : hud.snapLockSuffix}`);
        if (bannerTimer) clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => { bannerTimer = null; opts.setSnapBanner(null); }, 1800);
      }
    } else if (action === "disassemble") {
      opts.onToggleRef.current?.(part.stepNumber);
    }
  }

  function onPointerCancel(e: PointerEvent) {
    if (draggedPart) {
      renderer.domElement.style.cursor = "grab";
      try { renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    }
    draggedPart = null;
    downPart = null;
    controls.enabled = true;
    opts.setHoldingLabel(null);
  }

  const dom = renderer.domElement;
  const listeners: [keyof HTMLElementEventMap, (e: PointerEvent) => void][] = [
    ["pointermove", onPointerMove], ["pointerdown", onPointerDown], ["pointerup", onPointerUp], ["pointercancel", onPointerCancel],
  ];
  listeners.forEach(([ev, fn]) => dom.addEventListener(ev, fn as EventListener));
  const ro = attachCanvasResize(el, camera, renderer, getSize);

  return () => {
    ro.disconnect();
    if (bannerTimer) clearTimeout(bannerTimer);
    listeners.forEach(([ev, fn]) => dom.removeEventListener(ev, fn as EventListener));
    loop.stop();
  };
}
