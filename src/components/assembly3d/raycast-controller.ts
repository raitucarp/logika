import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { InteractivePartSpec, SharedPBRPack } from "./types";
import { startAssemblyLoop } from "./animate-loop";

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
  let pointerDownClient = { x: 0, y: 0 };

  const loop = startAssemblyLoop({ ...opts, getDragged: () => draggedPart, getHovered: () => hoveredPart });

  function updateNdc(e: PointerEvent) {
    const r = renderer.domElement.getBoundingClientRect();
    pointerNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }

  function pickPart(e: PointerEvent): InteractivePartSpec | null {
    updateNdc(e);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(parts.map((p) => p.group), true);
    const stepNum = hits[0]?.object.userData.stepNumber as number | undefined;
    return stepNum === undefined ? null : (parts.find((p) => p.stepNumber === stepNum) ?? null);
  }

  function onPointerMove(e: PointerEvent) {
    if (draggedPart) {
      updateNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
        draggedPart.group.position.copy(root.worldToLocal(intersectPt.clone().add(dragOffset)));
        const dist = draggedPart.group.position.distanceTo(draggedPart.assembledPos);
        opts.setHudText(
          dist < 0.72
            ? `Lepaskan sekarang untuk mengunci "${draggedPart.label}"!`
            : `Seret "${draggedPart.label}" menuju cincin emas bercahaya...`
        );
      }
      return;
    }
    hoveredPart = pickPart(e);
    if (hoveredPart) {
      const done = opts.checkedRef.current.includes(hoveredPart.stepNumber);
      renderer.domElement.style.cursor = "grab";
      opts.setHudText(
        done
          ? `"${hoveredPart.label}" (Terpasang) · Seret keluar atau klik untuk membedah`
          : `"${hoveredPart.label}" · Seret ke cincin emas atau klik untuk memasang`
      );
    } else {
      renderer.domElement.style.cursor = "default";
      opts.setHudText("Seret bagian 3D langsung di kanvas untuk merakit · Seret latar untuk memutar 360°");
    }
  }

  function onPointerDown(e: PointerEvent) {
    pointerDownClient = { x: e.clientX, y: e.clientY };
    const hit = pickPart(e);
    if (!hit) return;
    draggedPart = hit;
    controls.enabled = false;
    renderer.domElement.style.cursor = "grabbing";
    renderer.domElement.setPointerCapture(e.pointerId);
    opts.setHoldingLabel(hit.label);
    const worldPos = hit.group.getWorldPosition(new THREE.Vector3());
    const camDir = camera.getWorldDirection(new THREE.Vector3());
    dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), worldPos);
    updateNdc(e);
    raycaster.setFromCamera(pointerNdc, camera);
    if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) dragOffset.copy(worldPos).sub(intersectPt);
  }

  function onPointerUp(e: PointerEvent) {
    if (!draggedPart) return;
    const part = draggedPart;
    draggedPart = null;
    controls.enabled = true;
    renderer.domElement.style.cursor = "grab";
    opts.setHoldingLabel(null);
    try { renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* noop */ }

    const moveDist = Math.hypot(e.clientX - pointerDownClient.x, e.clientY - pointerDownClient.y);
    const isAssembled = opts.checkedRef.current.includes(part.stepNumber);
    const dist = part.group.position.distanceTo(part.assembledPos);
    const celebrate = (msg: string) => {
      loop.triggerBurst(part.assembledPos);
      opts.setSnapBanner(msg);
      setTimeout(() => opts.setSnapBanner(null), 1800);
    };

    if (moveDist < 8) {
      opts.onToggleRef.current?.(part.stepNumber);
      if (!isAssembled) celebrate(`"${part.label}" terpasang!`);
    } else if (!isAssembled && dist < 1.15) {
      opts.onToggleRef.current?.(part.stepNumber);
      celebrate(`"${part.label}" terkunci pas!`);
    } else if (isAssembled && dist > 0.85) {
      opts.onToggleRef.current?.(part.stepNumber);
    }
  }

  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerup", onPointerUp);

  const ro = new ResizeObserver(() => {
    const next = getSize();
    camera.aspect = next.w / next.h;
    camera.updateProjectionMatrix();
    renderer.setSize(next.w, next.h);
  });
  ro.observe(el);

  return () => {
    ro.disconnect();
    (["pointermove", "pointerdown", "pointerup"] as const).forEach((ev, i) =>
      renderer.domElement.removeEventListener(ev, [onPointerMove, onPointerDown, onPointerUp][i])
    );
    loop.stop();
  };
}
