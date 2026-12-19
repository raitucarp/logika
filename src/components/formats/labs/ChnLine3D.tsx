"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import type { ChnLineState, ChnLineStation } from "@/data/schema/chains-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildLineScene, type LineRig } from "./chn-line-scene";
import { stepLine, type LineView } from "./chn-line-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface ChnLine3DProps {
  readonly stations: ChnLineStation[];
  readonly states: ChnLineState[];
  readonly view: LineView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.12, y: -0.18 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The sago line on a stilt deck over Lake Sentani: click two stations to swap them, then send the pith down the line. */
export function ChnLine3D({ stations, states, view, hint, tag, onPick }: ChnLine3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<LineRig | null>(null);
  const viewRef = useRef<LineView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(map(stations, "id"), ",")}|${join(map(states, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildLineScene(scene, root, stations, states, viewRef.current.order);
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rigRef.current.stations, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null),
        onHover: () => undefined,
        onPick: (key) => onPickRef.current(key),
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
    orbit.rot.y = Math.max(-0.9, Math.min(0.9, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepLine(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={380}
        fov={38}
        backgroundColor="#9fc6d6"
        cameraPosition={[0, 2.3, 6.4]}
        lookAt={[0, 0.35, 0]}
        deps={[sig]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
