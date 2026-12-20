import type * as THREE from "three";
import { noop } from "lodash-es";
import { prepareShaders } from "@/components/three/prepare-shaders";

interface ShadedStage {
  readonly scene: THREE.Scene;
  readonly camera: THREE.Camera;
  readonly renderer: THREE.WebGLRenderer;
}

interface FrameHold {
  readonly pauseFrames: VoidFunction;
  readonly resumeFrames: VoidFunction;
}

/**
 * Holds the frames of a new level until the graphics card has prepared every program it draws with, so pressing play
 * does not freeze the page. A newer level, or the end of the stage, ends an older wait.
 */
export function createLevelShaders(stage: ShadedStage, { pauseFrames, resumeFrames }: FrameHold) {
  const levelShaders = { controller: new AbortController(), freeSamples: noop };

  const prepareLevel = async () => {
    levelShaders.controller.abort();
    const controller = new AbortController();
    const { signal } = controller;
    levelShaders.controller = controller;
    pauseFrames();
    const freeSamples = await prepareShaders(stage, signal);
    if (signal.aborted) return freeSamples();
    levelShaders.freeSamples();
    levelShaders.freeSamples = freeSamples;
    resumeFrames();
  };

  const disposeLevelShaders = () => {
    levelShaders.controller.abort();
    levelShaders.freeSamples();
  };

  return { prepareLevel, disposeLevelShaders };
}
