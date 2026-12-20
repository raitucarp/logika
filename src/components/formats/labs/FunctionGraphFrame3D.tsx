"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import type { FunctionGraphMember } from "@/data/schema/function-graphs-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildFrameScene, type FrameRig } from "./function-graph-frame-scene";
import { stepFrame, type FrameView } from "./function-graph-frame-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface FunctionGraphFrame3DProps {
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly view: FrameView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.08, y: -0.3 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const FUNCTION_GRAPH_FRAME_3D_STAGE = {
  height: 400,
  fieldOfView: 40,
  backgroundColor: "#3a2a1c",
  cameraPosition: [0, 2.1, 5.4],
  lookAt: [0, 1.45, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null);

/** The batik frame in 3D: click a cell to let the canting drop (or lift) a wax dot; the lamp behind the cloth tests each column. */
export function FunctionGraphFrame3D({ domain, codomain, view, hint, tag, onPick }: FunctionGraphFrame3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<FrameRig | null>(null);
  const viewRef = useRef<FrameView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const signature = `${join(map(domain, "id"), ",")}|${join(map(codomain, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildFrameScene(scene, root, domain, codomain);
      const onPickForOnPick = (key: string) => onPickRef.current(key);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rigRef.current.cells, "hit"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: noop,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // The dots and the lamp are read from a ref, so waxing a cell never rebuilds the frame.
    [domain, codomain]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.y = Math.max(-1.1, Math.min(1.1, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepFrame(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...FUNCTION_GRAPH_FRAME_3D_STAGE}
        dependencies={[signature]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
