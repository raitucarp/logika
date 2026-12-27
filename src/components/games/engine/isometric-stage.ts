import * as THREE from "three";
import { disposeSceneResources } from "@/components/three/dispose-three";
import paletteJson from "@/data/games/palette.json";
import { createLevelShaders } from "./level-shaders";
import { createPicker } from "./picking";
import { tickEffects } from "./shaders/effect-materials";
import { createStageCamera } from "./stage-camera";
import { createStageRenderer, createStageScene } from "./stage-scene";
import type { FrameCallback, GamePalette, IsometricStage } from "./types";

/** Longest step a frame may advance, so a background tab does not make things jump. */
const MAX_FRAME_SECONDS = 0.05;

/** Runs `renderFrame` after every subscriber, once per animation frame, except while paused. */
function createFrameLoop(renderFrame: VoidFunction) {
  const subscribers = new Set<FrameCallback>();
  const clock = new THREE.Clock();
  const loopState = { frameRequest: 0, elapsedSeconds: 0, isPaused: false };

  const runFrame = () => {
    loopState.frameRequest = requestAnimationFrame(runFrame);
    if (loopState.isPaused) return;
    const deltaSeconds = Math.min(clock.getDelta(), MAX_FRAME_SECONDS);
    loopState.elapsedSeconds += deltaSeconds;
    tickEffects(deltaSeconds);
    const notifySubscriber = (onFrame: FrameCallback) => onFrame(deltaSeconds, loopState.elapsedSeconds);
    subscribers.forEach(notifySubscriber);
    renderFrame();
  };
  runFrame();

  const onFrame = (callback: FrameCallback) => {
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  };
  const stopLoop = () => {
    cancelAnimationFrame(loopState.frameRequest);
    subscribers.clear();
  };
  const pauseFrames = () => {
    loopState.isPaused = true;
  };
  const resumeFrames = () => {
    loopState.isPaused = false;
  };
  return { onFrame, stopLoop, pauseFrames, resumeFrames };
}

/**
 * Creates the shared isometric stage inside `container`: an orthographic
 * camera at the true isometric angle, warm key light with soft shadows, a
 * cool rim light, a frame loop, resize handling, and picking helpers.
 */
export function createIsometricStage(container: HTMLElement): IsometricStage {
  const palette: GamePalette = paletteJson;
  const scene = createStageScene(palette);
  const renderer = createStageRenderer(container);
  const { domElement: canvas } = renderer;
  const { camera, fitCamera, setView } = createStageCamera(container, renderer);
  const root = new THREE.Group();
  scene.add(root);
  fitCamera();
  const resizeObserver = new ResizeObserver(fitCamera);
  resizeObserver.observe(container);

  const renderFrame = () => renderer.render(scene, camera);
  const { onFrame, stopLoop, pauseFrames, resumeFrames } = createFrameLoop(renderFrame);
  const { pick, pickExact, pickGround, pickTile, releasePicker } = createPicker(camera, canvas, root);
  const frameHold = { pauseFrames, resumeFrames };
  const { prepareLevel, disposeLevelShaders } = createLevelShaders({ scene, camera, renderer }, frameHold);

  const clearRoot = () => {
    const holder = new THREE.Scene();
    const rootChildren = [...root.children];
    const addHolder = (child: THREE.Object3D) => holder.add(child);
    rootChildren.forEach(addHolder);
    disposeSceneResources(holder);
  };

  const dispose = () => {
    stopLoop();
    resizeObserver.disconnect();
    releasePicker();
    disposeLevelShaders();
    clearRoot();
    disposeSceneResources(scene);
    renderer.dispose();
    canvas.remove();
  };

  return {
    scene,
    camera,
    renderer,
    root,
    canvas,
    palette,
    onFrame,
    setView,
    pick,
    pickExact,
    pickGround,
    pickTile,
    clearRoot,
    prepareLevel,
    dispose,
  };
}
