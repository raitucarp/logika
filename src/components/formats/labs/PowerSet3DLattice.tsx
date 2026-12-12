"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { makeLabelSprite } from "./three-label";

const LABELS = ["∅", "{a}", "{b}", "{a,b}", "{c}", "{a,c}", "{b,c}", "{a,b,c}"];
const POS_MAP: Record<number, [number, number]> = {
  0: [0, 0], 1: [-2.1, 0.4], 2: [0.0, -1.7], 4: [2.1, 0.5],
  3: [-1.9, -1.1], 5: [0.1, 1.85], 6: [2.0, -0.9], 7: [0, 0],
};

function coords(mask: number) {
  const level = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
  const [x, z] = POS_MAP[mask] ?? [0, 0];
  return new THREE.Vector3(x, (level - 1.5) * 1.25, z);
}

export function PowerSet3DLattice({
  activeMask,
  onSelectMask,
}: {
  activeMask: number;
  onSelectMask?: (mask: number) => void;
}) {
  const rotRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 });
  const [hoveredMask, setHoveredMask] = useState<number | null>(null);
  const onSelectRef = useRef(onSelectMask);
  useEffect(() => { onSelectRef.current = onSelectMask; }, [onSelectMask]);

  const handleSetup = useCallback(({ scene, camera, root, domElement }: ThreeStageContext) => {
    domElement.style.touchAction = "none";
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xfff4e0, 1.2);
    dir.position.set(4, 6, 5);
    scene.add(dir);
    root.rotation.set(rotRef.current.x, rotRef.current.y, 0);

    for (let m = 0; m < 8; m++) {
      for (let bit = 0; bit < 3; bit++) {
        if ((m & (1 << bit)) !== 0) continue;
        const target = m | (1 << bit);
        const inSub = (target & activeMask) === target;
        root.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([coords(m), coords(target)]),
            new THREE.LineBasicMaterial({ color: inSub ? 0x68b88a : 0x475569, transparent: true, opacity: inSub ? 0.95 : 0.45 })
          )
        );
      }
    }

    const sphereGeo = new THREE.SphereGeometry(0.25, 24, 24);
    const nodeMeshes: THREE.Mesh[] = [];
    for (let m = 0; m < 8; m++) {
      const isSel = m === activeMask;
      const isSub = (m & activeMask) === m;
      const pos = coords(m);
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({ color: isSel ? 0xe88058 : isSub ? 0x57be8e : 0x475569, emissive: isSel ? 0x7c2d12 : 0, roughness: 0.3 })
      );
      mesh.position.copy(pos);
      mesh.userData.mask = m;
      if (isSel) mesh.scale.setScalar(1.3);
      root.add(mesh);
      nodeMeshes.push(mesh);

      const sprite = makeLabelSprite(LABELS[m], isSel ? "#c85a32" : isSub ? "#2d6a4f" : "#1e293b", "#ffffff");
      sprite.position.set(pos.x, pos.y + 0.48, pos.z);
      root.add(sprite);
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pickNode = (e: PointerEvent): number | null => {
      const r = domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(nodeMeshes, false)[0];
      return typeof hit?.object.userData.mask === "number" ? (hit.object.userData.mask as number) : null;
    };

    const onDown = (e: PointerEvent) => {
      dragRef.current = { active: true, downX: e.clientX, downY: e.clientY, lastX: e.clientX, lastY: e.clientY };
      domElement.setPointerCapture(e.pointerId);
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
      try { domElement.releasePointerCapture(e.pointerId); } catch { /* noop */ }
      if (travel < 6) {
        const hit = pickNode(e);
        if (hit !== null) onSelectRef.current?.(hit);
      }
    };

    const onCancel = (e: PointerEvent) => {
      dragRef.current.active = false;
      try { domElement.releasePointerCapture(e.pointerId); } catch { /* noop */ }
      domElement.style.cursor = "grab";
    };

    const evs: [keyof HTMLElementEventMap, (e: PointerEvent) => void][] = [
      ["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onCancel],
    ];
    evs.forEach(([ev, fn]) => domElement.addEventListener(ev, fn as EventListener));
    return () => evs.forEach(([ev, fn]) => domElement.removeEventListener(ev, fn as EventListener));
  }, [activeMask]);

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    if (!dragRef.current.active) rotRef.current.y += 0.0035;
    root.rotation.set(rotRef.current.x, rotRef.current.y, 0);
  }, []);

  return (
    <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: "var(--border-strong)" }}>
      <ThreeStageCanvas height={320} fov={42} backgroundColor="#131c29" cameraPosition={[0, 1.8, 7.2]} deps={[activeMask]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className="absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="rounded-full bg-black/60 backdrop-blur-xs px-3 py-1 text-[11px] text-white/90">
          Oranye = Pilihanmu · Hijau = Himpunan bagian · Seret untuk memutar · Klik simpul untuk memilih
        </span>
        {hoveredMask !== null && (
          <span className="rounded-full bg-amber-500/90 px-3 py-1 text-[11px] font-mono-code font-bold text-slate-950">
            Inspeksi: {LABELS[hoveredMask]}
          </span>
        )}
      </div>
    </div>
  );
}
