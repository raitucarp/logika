"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { disposeSceneResources } from "./dispose-three";

export interface ThreeStageContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  root: THREE.Group;
  domElement: HTMLCanvasElement;
}

interface ThreeStageCanvasProps {
  height?: number;
  fov?: number;
  alpha?: boolean;
  backgroundColor?: string;
  cameraPosition?: [number, number, number];
  lookAt?: [number, number, number];
  className?: string;
  deps?: React.DependencyList;
  onSetup: (ctx: ThreeStageContext) => void | (() => void);
  onFrame?: (ctx: ThreeStageContext, elapsed: number) => void;
}

export function ThreeStageCanvas({
  height = 300,
  fov = 40,
  alpha = false,
  backgroundColor = "#101724",
  cameraPosition = [0, 2.0, 7.4],
  lookAt = [0, 0, 0],
  className = "w-full",
  deps = [],
  onSetup,
  onFrame,
}: ThreeStageCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const setupRef = useRef(onSetup);
  const frameRef = useRef(onFrame);
  useEffect(() => { setupRef.current = onSetup; }, [onSetup]);
  useEffect(() => { frameRef.current = onFrame; }, [onFrame]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const getSize = () => ({ w: Math.max(260, el.clientWidth || 640), h: height });
    const { w, h } = getSize();

    const scene = new THREE.Scene();
    if (!alpha && backgroundColor) scene.background = new THREE.Color(backgroundColor);

    const camera = new THREE.PerspectiveCamera(fov, w / h, 0.1, 100);
    camera.position.set(...cameraPosition);
    camera.lookAt(...lookAt);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cssText = `width:100%;height:${height}px;display:block;`;
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const root = new THREE.Group();
    scene.add(root);
    const ctx: ThreeStageContext = {
      scene,
      camera,
      renderer,
      root,
      domElement: renderer.domElement,
    };

    const userCleanup = setupRef.current(ctx);

    const ro = new ResizeObserver(() => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    });
    ro.observe(el);

    let rafId = 0;
    let elapsed = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      elapsed += 0.016;
      frameRef.current?.(ctx, elapsed);
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
      if (typeof userCleanup === "function") userCleanup();
      disposeSceneResources(scene);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return <div ref={containerRef} className={className} style={{ height }} />;
}
