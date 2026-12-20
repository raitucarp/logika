"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { LABELS, addLattice } from "./power-set-scene";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { listenToPointer } from "./pointer-listeners";

interface PowerSet3DLatticeProps {
  readonly activeMask: number;
  readonly hint: string;
  readonly inspectPrefix: string;
  readonly onSelectMask?: (mask: number) => void;
}

const POWER_SET3_D_LATTICE_STAGE = { height: 320, fov: 42, backgroundColor: "#131c29", cameraPosition: [0, 1.8, 7.2] } as const;

export function PowerSet3DLattice({ activeMask, onSelectMask, hint, inspectPrefix }: PowerSet3DLatticeProps) {
  const rotRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 });
  const [hoveredMask, setHoveredMask] = useState<number | null>(null);
  const onSelectRef = useRef(onSelectMask);
  useEffect(() => {
    onSelectRef.current = onSelectMask;
  }, [onSelectMask]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      domElement.style.touchAction = "none";
      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const dir = new THREE.DirectionalLight(0xfff4e0, 1.2);
      dir.position.set(4, 6, 5);
      scene.add(dir);
      root.rotation.set(rotRef.current.x, rotRef.current.y, 0);

      const nodeMeshes = addLattice(root, activeMask);

      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const pickNode = ({ clientX, clientY }: PointerEvent): number | null => {
        const r = domElement.getBoundingClientRect();
        ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.intersectObjects(nodeMeshes, false)[0];
        const mask: unknown = hit?.object.userData.mask;
        return typeof mask === "number" ? mask : null;
      };

      const onDown = ({ clientX, clientY, pointerId }: PointerEvent) => {
        dragRef.current = { active: true, downX: clientX, downY: clientY, lastX: clientX, lastY: clientY };
        domElement.setPointerCapture(pointerId);
      };
      const onMove = (e: PointerEvent) => {
        if (dragRef.current.active) {
          rotRef.current.y += (e.clientX - dragRef.current.lastX) * 0.01;
          rotRef.current.x = Math.max(-0.55, Math.min(0.55, rotRef.current.x + (e.clientY - dragRef.current.lastY) * 0.008));
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          domElement.style.cursor = "grabbing";
          return;
        }
        const hit = pickNode(e);
        setHoveredMask(hit);
        domElement.style.cursor = hit !== null ? "pointer" : "grab";
      };
      const onUp = (e: PointerEvent) => {
        const travel = Math.hypot(e.clientX - dragRef.current.downX, e.clientY - dragRef.current.downY);
        dragRef.current.active = false;
        try {
          domElement.releasePointerCapture(e.pointerId);
        } catch {
          /* noop */
        }
        if (travel < 6) {
          const hit = pickNode(e);
          if (hit !== null) onSelectRef.current?.(hit);
        }
      };

      const onCancel = ({ pointerId }: PointerEvent) => {
        dragRef.current.active = false;
        try {
          domElement.releasePointerCapture(pointerId);
        } catch {
          /* noop */
        }
        domElement.style.cursor = "grab";
      };

      return listenToPointer(domElement, { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onCancel });
    },
    [activeMask],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    if (!dragRef.current.active) rotRef.current.y += 0.0035;
    root.rotation.set(rotRef.current.x, rotRef.current.y, 0);
  }, []);

  const hoverCaption =
    hoveredMask !== null ? (
      <span className={LAB_LOOKS.stageTag}>
        {inspectPrefix} {LABELS[hoveredMask]}
      </span>
    ) : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...POWER_SET3_D_LATTICE_STAGE} deps={[activeMask]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {hoverCaption}
      </div>
    </div>
  );
}
