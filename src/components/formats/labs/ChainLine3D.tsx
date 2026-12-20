"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import type { ChainLineState, ChainLineStation } from "@/data/schema/chains-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildLineScene, type LineRig } from "./chain-line-scene";
import { stepLine, type LineView } from "./chain-line-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface ChainLine3DProps {
  readonly stations: ChainLineStation[];
  readonly states: ChainLineState[];
  readonly view: LineView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.12, y: -0.18 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const CHAIN_LINE_3D_STAGE = {
  height: 380,
  fieldOfView: 38,
  backgroundColor: "#9fc6d6",
  cameraPosition: [0, 2.3, 6.4],
  lookAt: [0, 0.35, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null);

/** The sago line on a stilt deck over Lake Sentani: click two stations to swap them, then send the pith down the line. */
export function ChainLine3D({ stations, states, view, hint, tag, onPick }: ChainLine3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<LineRig | null>(null);
  const viewRef = useRef<LineView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const signature = `${join(map(stations, "id"), ",")}|${join(map(states, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildLineScene(scene, root, stations, states, viewRef.current.order);
      const onPickForOnPick = (key: string) => onPickRef.current(key);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rigRef.current.stations, "hit"),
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
    // The order, the trip and the run are read from a ref, so swapping stations never rebuilds the deck.
    [stations, states]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.y = Math.max(-0.9, Math.min(0.9, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepLine(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...CHAIN_LINE_3D_STAGE}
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
