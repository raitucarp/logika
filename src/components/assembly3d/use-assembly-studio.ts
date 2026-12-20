"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { find, noop } from "lodash-es";
import type { AssemblyPart3D } from "@/data/topic-schema";
import { attachAssemblyController } from "./raycast-controller";
import { DIORAMA_BUILDERS } from "./diorama-registry";
import type { ControllerOptions } from "./raycast-hover";
import { prepareShaders } from "@/components/three/prepare-shaders";
import { createStudioScene } from "./scene-setup";
import { createSharedSurfacePack } from "./surface-ceramic-water";
import type { AssemblyVariant } from "./types";

const HOME_CAMERA_POSITION = [5.2, 4.4, 5.8] as const;
const HOME_CAMERA_TARGET = [0, 0.25, 0] as const;

type Studio = ReturnType<typeof createStudioScene>;
type StudioPart = ReturnType<Studio["collectParts"]>[number];
type StageMessages = Pick<ControllerOptions, "setHudText" | "setHoldingLabel" | "setSnapBanner">;

interface AssemblyStudioOptions extends StageMessages {
  readonly variant: AssemblyVariant;
  readonly parts3d?: readonly AssemblyPart3D[];
  readonly checkedSteps: readonly number[];
  readonly onToggleStep?: (stepNumber: number) => void;
  readonly isAutoSpinning: boolean;
}

interface AssemblyStudio {
  readonly mountRef: RefObject<HTMLDivElement | null>;
  readonly isSceneReady: boolean;
  readonly resetCamera: VoidFunction;
}

/** A ref that always holds the newest value, for the long-lived scene to read. */
function useLatestRef<Value>(value: Value) {
  const valueRef = useRef(value);
  const setValueRefCurrent = () => {
    valueRef.current = value;
  };
  useEffect(setValueRefCurrent, [value]);
  return valueRef;
}

/** The topic may rename a part (by step number) to suit its story. */
const withTopicLabel = (labelOverrides: readonly AssemblyPart3D[]) => (studioPart: StudioPart) => {
  const labelOverride = find(labelOverrides, { stepNumber: studioPart.stepNumber });
  return labelOverride ? { ...studioPart, label: labelOverride.label } : studioPart;
};

/** The 3D scene behind the stage: built once per diorama, shown once the graphics card is ready for it. */
export function useAssemblyStudio(options: AssemblyStudioOptions): AssemblyStudio {
  const { variant, parts3d, checkedSteps, onToggleStep, isAutoSpinning } = options;
  const { setHudText, setHoldingLabel, setSnapBanner } = options;
  const mountRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<Studio | null>(null);
  const [isSceneReady, setSceneReady] = useState(false);
  const checkedRef = useLatestRef(checkedSteps);
  const onToggleRef = useLatestRef(onToggleStep);
  const parts3dRef = useLatestRef(parts3d);
  const autoSpinRef = useLatestRef(isAutoSpinning);

  const buildAssemblyStudio = () => {
    const { current: mountElement } = mountRef;
    if (!mountElement) return;

    const studio = createStudioScene(mountElement, checkedRef);
    const { root, registerPart, collectParts } = studio;
    studioRef.current = studio;
    const surface = createSharedSurfacePack();
    const buildDiorama = DIORAMA_BUILDERS[variant];
    buildDiorama(root, surface, registerPart);

    const labelOverrides = parts3dRef.current ?? [];
    const parts = collectParts().map(withTopicLabel(labelOverrides));
    const visit = { hasLeft: false, detachController: noop };
    const openStage = () => {
      if (visit.hasLeft) return;
      const sceneOptions = { mountElement, ...studio, parts, surface };
      const liveState = { checkedRef, onToggleRef, autoSpinRef };
      const stageMessages = { setHudText, setHoldingLabel, setSnapBanner };
      visit.detachController = attachAssemblyController({ ...sceneOptions, ...liveState, ...stageMessages });
      setSceneReady(true);
    };
    const shaderPreparation = prepareShaders(studio);
    void shaderPreparation.then(openStage);

    return () => {
      visit.hasLeft = true;
      visit.detachController();
      const disposeStudio = (disposeSamples: VoidFunction) => {
        disposeSamples();
        studio.dispose(surface);
      };
      // The wait reads the scene's programs until the last one is ready, so the scene is kept that long.
      void shaderPreparation.then(disposeStudio);
    };
  };

  // The scene is built once per diorama; everything else reaches it through refs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(buildAssemblyStudio, [variant]);

  const resetCamera = () => {
    const { current: studio } = studioRef;
    if (!studio) return;
    const { camera, controls } = studio;
    camera.position.set(...HOME_CAMERA_POSITION);
    controls.target.set(...HOME_CAMERA_TARGET);
    controls.update();
  };

  return { mountRef, isSceneReady, resetCamera };
}
