"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import type { FnkMember } from "@/data/schema/function-kinds-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildRowScene, type RowRig } from "./fnk-saman-scene";
import { stepRow, type RowView } from "./fnk-saman-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface FnkSamanRow3DProps {
  readonly dancers: FnkMember[];
  readonly mats: FnkMember[];
  readonly view: RowView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.05, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The Saman row by the lake: dancers walk from the back to their kerawang mats; click one to send him to the next mat. */
export function FnkSamanRow3D({ dancers, mats, view, hint, tag, onPick }: FnkSamanRow3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<RowRig | null>(null);
  const viewRef = useRef<RowView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(map(dancers, "id"), ",")}|${join(map(mats, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const rig = buildRowScene(scene, root, dancers, mats);
      rigRef.current = rig;
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rig.dancers, ({ figure }) => figure.hit),
        state: orbitRef.current,
        readKey: ({ userData: { dancerId } }: THREE.Object3D) => (typeof dancerId === "string" ? dancerId : null),
        onHover: () => undefined,
        onPick: (id) => onPickRef.current(id),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Who kneels where is read from a ref each frame, so moving a dancer never rebuilds the row.
    [dancers, mats]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.y = Math.max(-0.9, Math.min(0.9, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepRow(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={380}
        fov={42}
        backgroundColor="#9fb8c4"
        cameraPosition={[0, 2.5, 4.6]}
        lookAt={[0, 0.25, -0.1]}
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
