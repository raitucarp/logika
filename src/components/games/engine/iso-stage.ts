import * as THREE from "three";
import { disposeSceneResources } from "@/components/three/dispose-three";
import paletteJson from "@/data/games/palette.json";
import { createPicker } from "./picking";
import { tickFx } from "./shaders/fx-materials";
import { createStageCamera } from "./stage-camera";
import { createStageRenderer, createStageScene } from "./stage-scene";
import type { FrameCallback, GamePalette, IsoStage } from "./types";

/** Longest step a frame may advance, so a background tab does not make things jump. */
const MAX_FRAME_SECONDS = 0.05;

/** Runs `renderFrame` after every subscriber, once per animation frame. */
function createFrameLoop(renderFrame: () => void) {
  const subscribers = new Set<FrameCallback>();
  const clock = new THREE.Clock();
  const loopState = { frameRequest: 0, elapsedSeconds: 0 };

  const runFrame = () => {
    loopState.frameRequest = requestAnimationFrame(runFrame);
    const deltaSeconds = Math.min(clock.getDelta(), MAX_FRAME_SECONDS);
    loopState.elapsedSeconds += deltaSeconds;
    tickFx(deltaSeconds);
    subscribers.forEach((onFrame) => onFrame(deltaSeconds, loopState.elapsedSeconds));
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
  return { onFrame, stopLoop };
}

/**
 * Creates the shared isometric stage inside `container`: an orthographic
 * camera at the true isometric angle, warm key light with soft shadows, a
 * cool rim light, a frame loop, resize handling, and picking helpers.
 */
export function createIsoStage(container: HTMLElement): IsoStage {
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
  const { onFrame, stopLoop } = createFrameLoop(renderFrame);
  const { pick, pickGround, pickTile } = createPicker(camera, canvas, root);

  const clearRoot = () => {
    const holder = new THREE.Scene();
    const rootChildren = [...root.children];
    rootChildren.forEach((child) => holder.add(child));
    disposeSceneResources(holder);
  };

  const dispose = () => {
    stopLoop();
    resizeObserver.disconnect();
    clearRoot();
    disposeSceneResources(scene);
    renderer.dispose();
    canvas.remove();
  };

  return { scene, camera, renderer, root, canvas, palette, onFrame, setView, pick, pickGround, pickTile, clearRoot, dispose };
}
