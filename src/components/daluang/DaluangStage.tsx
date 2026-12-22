"use client";

import React, { Suspense, useState, useSyncExternalStore } from "react";
import { once } from "lodash-es";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { SceneFrame } from "@/components/ui/SceneFrame";
import { DaluangAtmosphere } from "./DaluangAtmosphere";
import { DaluangFinish } from "./DaluangFinish";
import { DaluangLight } from "./DaluangLight";
import { QUALITY_SETTINGS, canDrawWebGl, lighterQuality, type GraphicsQuality } from "./quality";
import { RevealWhenCompiled } from "./RevealWhenCompiled";

type Position = readonly [number, number, number];

interface DaluangStageProps extends React.PropsWithChildren {
  readonly label: string;
  /** What shows instead of the scene in a browser that cannot draw WebGL. */
  readonly stillPicture: React.ReactNode;
  readonly cameraPosition: Position;
  /** The visitor's own choice; without it the stage starts strong and steps down when frames come too slowly. */
  readonly quality?: GraphicsQuality;
  readonly className?: string;
}

const SHADOW_KIND = "soft";
/** The finishing passes tone the picture, so the renderer itself leaves colours untouched. */
const IS_TONED_BY_FINISH = true;
const GRAPHICS_OPTIONS = { antialias: false, powerPreference: "high-performance" } as const;
const FIELD_OF_VIEW = 35;
const SCENE_ROLE = "img";
const FRAME_CLASS_NAMES = { shown: "transition-opacity duration-500", hidden: "opacity-0" } as const;
const isDrawableOnce = once(canDrawWebGl);
const ignoreChanges = () => () => undefined;
const assumeDrawable = () => true;

/** Whether this browser draws WebGL; the page is built on a server, which assumes it does. */
const useCanDrawWebGl = () => useSyncExternalStore(ignoreChanges, isDrawableOnce, assumeDrawable);

/**
 * The one way to draw a 3D scene on the site: Realisme Daluang light, air and finish around the scene's own
 * objects, a quality that fits the device, and a still picture for browsers without WebGL.
 */
export function DaluangStage({ label, stillPicture, cameraPosition, quality, className, children }: DaluangStageProps) {
  const isDrawable = useCanDrawWebGl();
  const [automaticQuality, setAutomaticQuality] = useState<GraphicsQuality>("strong");
  const [isRevealed, setIsRevealed] = useState(false);
  const stepDown = () => setAutomaticQuality(lighterQuality);
  if (!isDrawable) return stillPicture;
  const settings = QUALITY_SETTINGS[quality ?? automaticQuality];
  const camera = { position: cameraPosition, fov: FIELD_OF_VIEW };
  const frameClassName = `${className ?? ""} ${isRevealed ? FRAME_CLASS_NAMES.shown : FRAME_CLASS_NAMES.hidden}`;
  return (
    <SceneFrame role={SCENE_ROLE} label={label} className={frameClassName}>
      <Canvas
        dpr={settings.pixelRatio}
        shadows={SHADOW_KIND}
        flat={IS_TONED_BY_FINISH}
        camera={camera}
        gl={GRAPHICS_OPTIONS}
      >
        <PerformanceMonitor onDecline={stepDown} />
        <DaluangAtmosphere />
        <DaluangLight shadowMapSize={settings.shadowMapSize} />
        <Suspense>
          {children}
          <RevealWhenCompiled onReady={setIsRevealed} />
        </Suspense>
        <DaluangFinish settings={settings} />
      </Canvas>
    </SceneFrame>
  );
}
