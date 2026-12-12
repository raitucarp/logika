"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { makeLabelSprite } from "./three-label";

const ITEM_COLORS: Record<string, number> = {
  "1": 0xf06449, "2": 0xebc163, "3": 0x49b6c6, "4": 0x60a5fa, "5": 0xc084fc, "6": 0xf472b6,
};

function populateVessel(
  group: THREE.Group, items: string[], otherItems: string[], centerX: number,
  angleOffset: number, sphereGeo: THREE.BufferGeometry, getName: (id: string) => string
) {
  const positions = new Map<string, THREE.Vector3>();
  items.forEach((id, i) => {
    const ang = (i / Math.max(1, items.length)) * Math.PI * 2 + angleOffset;
    const p = new THREE.Vector3(centerX + Math.cos(ang) * 0.92, -0.08 + i * 0.32, Math.sin(ang) * 0.92);
    positions.set(id, p);
    const matched = otherItems.includes(id);
    const mesh = new THREE.Mesh(
      sphereGeo,
      new THREE.MeshStandardMaterial({ color: ITEM_COLORS[id] ?? 0xffffff, emissive: matched ? 0x000000 : 0x7f1d1d, roughness: 0.25 })
    );
    mesh.position.copy(p);
    group.add(mesh);

    const sp = makeLabelSprite(getName(id), matched ? "#1e293b" : "#991b1b", "#ffffff");
    sp.position.set(p.x, p.y + 0.48, p.z);
    sp.scale.set(1.15, 0.52, 1);
    group.add(sp);
  });
  return positions;
}

export function Extensionality3DVessels({
  uniqueA,
  uniqueB,
  getName,
}: {
  uniqueA: string[];
  uniqueB: string[];
  getName: (id: string) => string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#101724");
    const getSize = () => ({ w: Math.max(260, el.clientWidth || 640), h: 300 });
    const { w, h } = getSize();

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 2.0, 7.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cssText = "width:100%;height:300px;display:block;";
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(16, 28, 0x1f5c6e, 0x182334);
    grid.position.y = -1.45;
    scene.add(grid, new THREE.AmbientLight(0xffffff, 0.85));
    const light = new THREE.DirectionalLight(0xfff4e0, 1.3);
    light.position.set(4, 7, 5);
    scene.add(light);

    const group = new THREE.Group();
    scene.add(group);

    const isEqual = uniqueA.length === uniqueB.length && uniqueA.every((x) => uniqueB.includes(x));
    const vesselGeo = new THREE.CylinderGeometry(1.45, 1.25, 1.4, 36, 1, true);
    const addVessel = (x: number, color: number, title: string, lblBg: string) => {
      const m = new THREE.Mesh(
        vesselGeo,
        new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.24, side: THREE.DoubleSide, roughness: 0.2 })
      );
      m.position.set(x, -0.35, 0);
      group.add(m);
      const lbl = makeLabelSprite(title, lblBg, "#ffffff");
      lbl.position.set(x, -1.25, 0.4);
      lbl.scale.set(1.5, 0.65, 1);
      group.add(lbl);
    };
    addVessel(-2.05, isEqual ? 0x49b6c6 : 0xf06449, "Wadah A", isEqual ? "#1f5c6e" : "#b83b2a");
    addVessel(2.05, isEqual ? 0x49b6c6 : 0xebc163, "Wadah B", isEqual ? "#1f5c6e" : "#b58124");

    const sphereGeo = new THREE.OctahedronGeometry(0.26, 2);
    const posA = populateVessel(group, uniqueA, uniqueB, -2.1, 0.35, sphereGeo, getName);
    const posB = populateVessel(group, uniqueB, uniqueA, 2.1, 1.05, sphereGeo, getName);

    uniqueA.forEach((id) => {
      const p1 = posA.get(id);
      const p2 = posB.get(id);
      if (!p1 || !p2) return;
      const mid = new THREE.Vector3(0, Math.max(p1.y, p2.y) + 1.05, (p1.z + p2.z) * 0.5);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
          new THREE.LineBasicMaterial({ color: isEqual ? 0x49b6c6 : 0xebc163, transparent: true, opacity: 0.85 })
        )
      );
    });

    const ro = new ResizeObserver(() => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    });
    ro.observe(el);

    let rafId = 0;
    let t = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      t += 0.008;
      group.rotation.y = Math.sin(t) * 0.22;
      renderer.render(scene, camera);
    }
    animate();

    return () => { ro.disconnect(); cancelAnimationFrame(rafId); renderer.dispose(); };
  }, [uniqueA, uniqueB, getName]);

  return (
    <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: "var(--border-strong)" }}>
      <div ref={containerRef} className="w-full h-[300px]" />
      <div className="absolute bottom-2.5 left-3 rounded-full bg-black/60 backdrop-blur-xs px-3 py-1 text-[11px] text-white/90">
        Garis lengkung menghubungkan pasangan unsur yang cocok antara Wadah A dan Wadah B
      </div>
    </div>
  );
}
