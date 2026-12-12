"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { makeLabelSprite } from "./three-label";

const LABELS = ["∅", "{a}", "{b}", "{a,b}", "{c}", "{a,c}", "{b,c}", "{a,b,c}"];
const POS_MAP: Record<number, [number, number]> = {
  0: [0, 0],
  1: [-2.1, 0.4],
  2: [0.0, -1.7],
  4: [2.1, 0.5],
  3: [-1.9, -1.1],
  5: [0.1, 1.85],
  6: [2.0, -0.9],
  7: [0, 0],
};

function coords(mask: number) {
  const level = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
  const [x, z] = POS_MAP[mask] ?? [0, 0];
  return new THREE.Vector3(x, (level - 1.5) * 1.25, z);
}

export function PowerSet3DLattice({ activeMask }: { activeMask: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#131c29");
    const getSize = () => ({ w: Math.max(260, el.clientWidth || 640), h: 320 });
    const { w, h } = getSize();

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 1.8, 7.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cssText = "width:100%;height:320px;display:block;";
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xfff4e0, 1.2);
    dir.position.set(4, 6, 5);
    scene.add(dir);

    const group = new THREE.Group();
    scene.add(group);

    for (let m = 0; m < 8; m++) {
      for (let bit = 0; bit < 3; bit++) {
        if ((m & (1 << bit)) === 0) {
          const target = m | (1 << bit);
          const inSub = (target & activeMask) === target;
          const edgeMat = new THREE.LineBasicMaterial({
            color: inSub ? 0x68b88a : 0x475569,
            transparent: true,
            opacity: inSub ? 0.95 : 0.45,
          });
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([coords(m), coords(target)]), edgeMat));
        }
      }
    }

    const sphereGeo = new THREE.SphereGeometry(0.24, 24, 24);
    for (let m = 0; m < 8; m++) {
      const isSelected = m === activeMask;
      const isSubset = (m & activeMask) === m;
      const pos = coords(m);
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color: isSelected ? 0xe88058 : isSubset ? 0x57be8e : 0x475569,
          emissive: isSelected ? 0x7c2d12 : 0x000000,
          roughness: 0.3,
        })
      );
      mesh.position.copy(pos);
      if (isSelected) mesh.scale.setScalar(1.3);
      group.add(mesh);

      const sprite = makeLabelSprite(
        LABELS[m],
        isSelected ? "#c85a32" : isSubset ? "#2d6a4f" : "#1e293b",
        "#ffffff"
      );
      sprite.position.set(pos.x, pos.y + 0.48, pos.z);
      group.add(sprite);
    }

    const resizeObserver = new ResizeObserver(() => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    });
    resizeObserver.observe(el);

    let frameId = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      group.rotation.y += 0.0055;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
  }, [activeMask]);

  return (
    <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: "var(--border-strong)" }}>
      <div ref={containerRef} className="w-full h-[320px]" />
      <div className="absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="rounded-full bg-black/60 backdrop-blur-xs px-3 py-1 text-[11px] text-white/90">
          Oranye = Pilihanmu · Hijau = Semua himpunan bagiannya
        </span>
      </div>
    </div>
  );
}
