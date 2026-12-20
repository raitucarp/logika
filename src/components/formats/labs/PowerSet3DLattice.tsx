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

const POWER_SET_3D_LATTICE_STAGE = {
  height: 320,
  fieldOfView: 42,
  backgroundColor: "#131c29",
  cameraPosition: [0, 1.8, 7.2],
} as const;

export function PowerSet3DLattice({ activeMask, onSelectMask, hint, inspectPrefix }: PowerSet3DLatticeProps) {
  const rotationRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 });
  const [hoveredMask, setHoveredMask] = useState<number | null>(null);
  const onSelectRef = useRef(onSelectMask);
  const setOnSelectRefCurrent = () => {
    onSelectRef.current = onSelectMask;
  };
  useEffect(setOnSelectRefCurrent, [onSelectMask]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      canvasElement.style.touchAction = "none";
      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const direction = new THREE.DirectionalLight(0xfff4e0, 1.2);
      direction.position.set(4, 6, 5);
      scene.add(direction);
      root.rotation.set(rotationRef.current.x, rotationRef.current.y, 0);

      const nodeMeshes = addLattice(root, activeMask);

      const raycaster = new THREE.Raycaster();
      const normalizedDevice = new THREE.Vector2();
      const pickNode = ({ clientX, clientY }: PointerEvent): number | null => {
        const bounds = canvasElement.getBoundingClientRect();
        normalizedDevice.set(
          ((clientX - bounds.left) / bounds.width) * 2 - 1,
          -((clientY - bounds.top) / bounds.height) * 2 + 1
        );
        raycaster.setFromCamera(normalizedDevice, camera);
        const hit = raycaster.intersectObjects(nodeMeshes, false)[0];
        const mask: unknown = hit?.object.userData.mask;
        return typeof mask === "number" ? mask : null;
      };

      const onDown = ({ clientX, clientY, pointerId }: PointerEvent) => {
        dragRef.current = { active: true, downX: clientX, downY: clientY, lastX: clientX, lastY: clientY };
        canvasElement.setPointerCapture(pointerId);
      };
      const onMove = (event: PointerEvent) => {
        if (dragRef.current.active) {
          rotationRef.current.y += (event.clientX - dragRef.current.lastX) * 0.01;
          rotationRef.current.x = Math.max(
            -0.55,
            Math.min(0.55, rotationRef.current.x + (event.clientY - dragRef.current.lastY) * 0.008)
          );
          dragRef.current.lastX = event.clientX;
          dragRef.current.lastY = event.clientY;
          canvasElement.style.cursor = "grabbing";
          return;
        }
        const hit = pickNode(event);
        setHoveredMask(hit);
        canvasElement.style.cursor = hit !== null ? "pointer" : "grab";
      };
      const onUp = (event: PointerEvent) => {
        const travel = Math.hypot(event.clientX - dragRef.current.downX, event.clientY - dragRef.current.downY);
        dragRef.current.active = false;
        try {
          canvasElement.releasePointerCapture(event.pointerId);
        } catch {
          /* noop */
        }
        if (travel < 6) {
          const hit = pickNode(event);
          if (hit !== null) onSelectRef.current?.(hit);
        }
      };

      const onCancel = ({ pointerId }: PointerEvent) => {
        dragRef.current.active = false;
        try {
          canvasElement.releasePointerCapture(pointerId);
        } catch {
          /* noop */
        }
        canvasElement.style.cursor = "grab";
      };

      return listenToPointer(canvasElement, {
        pointerdown: onDown,
        pointermove: onMove,
        pointerup: onUp,
        pointercancel: onCancel,
      });
    },
    [activeMask]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    if (!dragRef.current.active) rotationRef.current.y += 0.0035;
    root.rotation.set(rotationRef.current.x, rotationRef.current.y, 0);
  }, []);

  const hoverCaption =
    hoveredMask !== null ? (
      <span className={LAB_LOOKS.stageTag}>
        {inspectPrefix} {LABELS[hoveredMask]}
      </span>
    ) : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...POWER_SET_3D_LATTICE_STAGE}
        dependencies={[activeMask]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {hoverCaption}
      </div>
    </div>
  );
}
