"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { noop } from "lodash-es";
import { disposeSceneResources } from "./dispose-three";
import { prepareShaders } from "./prepare-shaders";

export interface ThreeStageContext {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly root: THREE.Group;
  readonly canvasElement: HTMLCanvasElement;
}

type Vector3Tuple = readonly [number, number, number];

interface ThreeStageCanvasProps {
  readonly height?: number;
  readonly fieldOfView?: number;
  readonly alpha?: boolean;
  readonly backgroundColor?: string;
  readonly cameraPosition?: Vector3Tuple;
  readonly lookAt?: Vector3Tuple;
  readonly className?: string;
  readonly dependencies?: React.DependencyList;
  readonly onSetup: (stageContext: ThreeStageContext) => void | (() => void);
  readonly onFrame?: (stageContext: ThreeStageContext, elapsed: number) => void;
}

const MIN_STAGE_WIDTH = 260;
const FALLBACK_STAGE_WIDTH = 640;
const NEAR_PLANE = 0.1;
const FAR_PLANE = 100;
const MAX_PIXEL_RATIO = 2;
/** Every frame advances the stage clock by one 60 fps tick, whatever the real frame time. */
const FRAME_TICK = 0.016;
const DEFAULT_CAMERA_POSITION: Vector3Tuple = [0, 2.0, 7.4];
const ORIGIN: Vector3Tuple = [0, 0, 0];
const NO_DEPENDENCIES: React.DependencyList = [];

/** Keeps the newest callback in a ref so the long-lived scene always calls the current one. */
function useLatest<Callback>(callback: Callback) {
  const callbackRef = useRef(callback);
  const setCallbackRefCurrent = () => {
    callbackRef.current = callback;
  };
  useEffect(setCallbackRefCurrent, [callback]);
  return callbackRef;
}

export function ThreeStageCanvas({
  height = 300,
  fieldOfView = 40,
  alpha = false,
  backgroundColor = "#101724",
  cameraPosition = DEFAULT_CAMERA_POSITION,
  lookAt = ORIGIN,
  className = "w-full",
  dependencies = NO_DEPENDENCIES,
  onSetup,
  onFrame,
}: ThreeStageCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const setupRef = useLatest(onSetup);
  const frameRef = useLatest(onFrame);
  const startThreeStage = () => {
    const { current: container } = containerRef;
    if (!container) return;

    const stageSizeOf = () => ({
      width: Math.max(MIN_STAGE_WIDTH, container.clientWidth || FALLBACK_STAGE_WIDTH),
      height,
    });
    const { width } = stageSizeOf();

    const scene = new THREE.Scene();
    const hasBackground = !alpha && Boolean(backgroundColor);
    if (hasBackground) scene.background = new THREE.Color(backgroundColor);

    const camera = new THREE.PerspectiveCamera(fieldOfView, width / height, NEAR_PLANE, FAR_PLANE);
    camera.position.set(...cameraPosition);
    camera.lookAt(...lookAt);

    const rendererOptions = { antialias: true, alpha };
    const renderer = new THREE.WebGLRenderer(rendererOptions);
    const { domElement: canvasElement } = renderer;
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    renderer.setSize(width, height);
    renderer.setPixelRatio(pixelRatio);
    canvasElement.style.cssText = `width:100%;height:${height}px;display:block;`;
    container.innerHTML = "";
    container.appendChild(canvasElement);

    const root = new THREE.Group();
    scene.add(root);
    const stageContext: ThreeStageContext = { scene, camera, renderer, root, canvasElement };

    const userCleanup = setupRef.current(stageContext);
    const fitRendererToContainer = () => {
      const { width: nextWidth, height: nextHeight } = stageSizeOf();
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    };

    const resizeObserver = new ResizeObserver(fitRendererToContainer);
    resizeObserver.observe(container);

    const loop = { frameRequest: 0, elapsed: 0, freeSamples: noop };
    const animate = () => {
      loop.frameRequest = requestAnimationFrame(animate);
      loop.elapsed += FRAME_TICK;
      frameRef.current?.(stageContext, loop.elapsed);
      renderer.render(scene, camera);
    };
    // The first frame waits for the graphics card, so building the scene's shaders does not freeze the page.
    const shaderPreparation = new AbortController();
    const { signal } = shaderPreparation;
    const startDrawing = (freeSamples: VoidFunction) => {
      if (signal.aborted) return freeSamples();
      loop.freeSamples = freeSamples;
      animate();
    };
    void prepareShaders(stageContext, signal).then(startDrawing);

    return () => {
      shaderPreparation.abort();
      resizeObserver.disconnect();
      cancelAnimationFrame(loop.frameRequest);
      loop.freeSamples();
      if (typeof userCleanup === "function") userCleanup();
      disposeSceneResources(scene);
      renderer.dispose();
    };
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(startThreeStage, dependencies);

  const containerStyle = { height };
  return <div ref={containerRef} className={className} style={containerStyle} />;
}
