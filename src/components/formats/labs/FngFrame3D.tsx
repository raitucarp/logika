"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import type { FngMember } from "@/data/schema/function-graphs-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildFrameScene, type FrameRig } from "./fng-frame-scene";
import { stepFrame, type FrameView } from "./fng-frame-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface FngFrame3DProps {
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
  readonly view: FrameView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.08, y: -0.3 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The batik frame in 3D: click a cell to let the canting drop (or lift) a wax dot; the lamp behind the cloth tests each column. */
export function FngFrame3D({ domain, codomain, view, hint, tag, onPick }: FngFrame3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<FrameRig | null>(null);
  const viewRef = useRef<FrameView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(map(domain, "id"), ",")}|${join(map(codomain, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildFrameScene(scene, root, domain, codomain);
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rigRef.current.cells, "hit"),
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
    // The dots and the lamp are read from a ref, so waxing a cell never rebuilds the frame.
    [domain, codomain]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.y = Math.max(-1.1, Math.min(1.1, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepFrame(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={400}
        fov={40}
        backgroundColor="#3a2a1c"
        cameraPosition={[0, 2.1, 5.4]}
        lookAt={[0, 1.45, 0]}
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
