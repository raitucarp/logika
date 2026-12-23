"use client";

import React, { Suspense, useState, useSyncExternalStore } from "react";
import { once } from "lodash-es";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { SceneFrame, type SceneRole } from "@/components/ui/SceneFrame";
import { CameraAim } from "./CameraAim";
import { DaluangAtmosphere } from "./DaluangAtmosphere";
import { DaluangFinish } from "./DaluangFinish";
import { DaluangLight } from "./DaluangLight";
import { DaluangNight } from "./DaluangNight";
import { FrameFit, type FrameExtent } from "./FrameFit";
import { InkSeep } from "./InkSeep";
import { PaperFootprint } from "./PaperFootprint";
import { QUALITY_SETTINGS, canDrawWebGl, lighterQuality, type GraphicsQuality } from "./quality";
import { RevealWhenCompiled } from "./RevealWhenCompiled";
import { StageMotionContext } from "./stage-motion";
import { TextureSharpening } from "./TextureSharpening";
import { useStyleTrial } from "./style-trial";

type Position = readonly [number, number, number];
/** Perspective for close looks; isometric (orthographic, no vanishing point) for dioramas and game boards. */
type StageView = "perspective" | "isometric";

interface DaluangStageProps extends React.PropsWithChildren {
  readonly label: string;
  /** What shows instead of the scene in a browser that cannot draw WebGL. */
  readonly stillPicture: React.ReactNode;
  /** Where the camera stands, measured from the point it looks at. */
  readonly cameraPosition: Position;
  /** The point the camera looks at; the origin unless given. */
  readonly cameraTarget?: Position;
  readonly view?: StageView;
  /** Pixels per metre in the isometric view. */
  readonly zoom?: number;
  /** The visitor's own choice; without it the stage starts strong and steps down when frames come too slowly. */
  readonly quality?: GraphicsQuality;
  readonly className?: string;
  /** "img" unless the stage sits inside a frame that names it and takes its keys, such as a game board. */
  readonly role?: SceneRole;
  /** The lowest height of the world in metres, for the foundation's paper edge: a sea below the ground needs it. */
  readonly floor?: number;
  /** The drawing's size and rise on screen at zoom 1; with it, the foundation fits the world to its frame. */
  readonly extent?: FrameExtent;
}

/** Percentage-closer filtering: three r182 dropped the soft variant and falls back to this one anyway. */
const SHADOW_KIND = "percentage";
/** The finishing passes tone the picture, so the renderer itself leaves colours untouched. */
const IS_TONED_BY_FINISH = true;
const GRAPHICS_OPTIONS = { antialias: false, powerPreference: "high-performance" } as const;
const FIELD_OF_VIEW = 35;
const ISOMETRIC_ZOOM = 60;
const ISOMETRIC_DEPTH = { near: 0.1, far: 200 } as const;
const SCENE_ROLE: SceneRole = "img";
const ORIGIN: Position = [0, 0, 0];
/** Where a world without a sea ends below: just under its ground. */
const GROUND_FLOOR = -0.02;
const FRAME_CLASS_NAMES = {
  shown: "transition-opacity duration-500",
  hidden: "opacity-0",
  /** With the paper edge on, the scene is drawn on its own sheet of daluang rather than on the page behind it. */
  paper:
    "bg-[#f6f0e4] bg-[linear-gradient(rgb(246_240_228/0.86),rgb(246_240_228/0.86)),url(/images/tekstur/serat-daluang.webp)] bg-size-[1400px]",
  /** Fondasi: the same sheet, its fibres quieter, so the drawing's flat fields stand out; nila paper at night. */
  quietPaper:
    "bg-[#f6f0e4] bg-[linear-gradient(rgb(246_240_228/0.94),rgb(246_240_228/0.94)),url(/images/tekstur/serat-daluang.webp)] bg-size-[1400px] dark:bg-[#1b2236] dark:bg-[linear-gradient(rgb(27_34_54/0.96),rgb(27_34_54/0.96)),url(/images/tekstur/serat-daluang.webp)]",
} as const;
const isDrawableOnce = once(canDrawWebGl);
const ignoreChanges = () => () => undefined;
const assumeDrawable = () => true;

/** Whether this browser draws WebGL; the page is built on a server, which assumes it does. */
const useCanDrawWebGl = () => useSyncExternalStore(ignoreChanges, isDrawableOnce, assumeDrawable);

/** The one way to draw a 3D scene: Daluang light, air and finish, a quality that fits the device, a still fallback. */
export function DaluangStage(props: DaluangStageProps) {
  const {
    label,
    stillPicture,
    cameraPosition,
    cameraTarget = ORIGIN,
    view,
    zoom,
    quality,
    className,
    role = SCENE_ROLE,
    floor = GROUND_FLOOR,
    extent,
    children,
  } = props;
  const isDrawable = useCanDrawWebGl();
  const { hasPaperEdge, hasFoundation } = useStyleTrial();
  const isFootprintOn = hasPaperEdge && hasFoundation;
  const [automaticQuality, setAutomaticQuality] = useState<GraphicsQuality>("strong");
  const [isRevealed, setIsRevealed] = useState(false);
  const isReducedMotion = useReducedMotion() ?? false;
  const stepDown = () => setAutomaticQuality(lighterQuality);
  if (!isDrawable) return stillPicture;
  const settings = QUALITY_SETTINGS[quality ?? automaticQuality];
  const isMoving = settings.hasMotion && !isReducedMotion;
  const { textureDetail } = settings;
  const isIsometric = view === "isometric";
  const [targetX, targetY, targetZ] = cameraTarget;
  const [offsetX, offsetY, offsetZ] = cameraPosition;
  const standing: Position = [targetX + offsetX, targetY + offsetY, targetZ + offsetZ];
  const isometricCamera = { position: standing, zoom: zoom ?? ISOMETRIC_ZOOM, ...ISOMETRIC_DEPTH };
  const camera = isIsometric ? isometricCamera : { position: standing, fov: FIELD_OF_VIEW };
  const viewDistance = Math.hypot(...cameraPosition);
  const revealClassName = isRevealed ? FRAME_CLASS_NAMES.shown : FRAME_CLASS_NAMES.hidden;
  const sheetClassName = hasFoundation ? FRAME_CLASS_NAMES.quietPaper : FRAME_CLASS_NAMES.paper;
  const paperClassName = hasPaperEdge ? sheetClassName : "";
  const fitted = hasFoundation && isIsometric && extent ? <FrameFit extent={extent} /> : null;
  const frameClassName = `${className ?? ""} ${revealClassName} ${paperClassName}`;
  return (
    <SceneFrame role={role} label={label} className={frameClassName}>
      <Canvas
        dpr={settings.pixelRatio}
        shadows={SHADOW_KIND}
        flat={IS_TONED_BY_FINISH}
        orthographic={isIsometric}
        camera={camera}
        gl={GRAPHICS_OPTIONS}
      >
        <CameraAim target={cameraTarget} />
        {fitted}
        <StageMotionContext.Provider value={isMoving}>
          <TextureSharpening sharpest={textureDetail} isRevealed={isRevealed}>
            <PerformanceMonitor onDecline={stepDown} />
            <InkSeep isRevealed={isRevealed} />
            <PaperFootprint isOn={isFootprintOn} floor={floor} />
            <DaluangAtmosphere viewDistance={viewDistance} />
            <DaluangLight shadowMapSize={settings.shadowMapSize} />
            <DaluangNight />
            <Suspense>
              {children}
              <RevealWhenCompiled onReady={setIsRevealed} />
            </Suspense>
            <DaluangFinish settings={settings} />
          </TextureSharpening>
        </StageMotionContext.Provider>
      </Canvas>
    </SceneFrame>
  );
}
