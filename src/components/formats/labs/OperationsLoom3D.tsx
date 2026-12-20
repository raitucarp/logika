"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import type { OperationsMember } from "@/data/schema/operations-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildLoomScene } from "./operations-loom-scene";
import { buildLoomRig, type LoomRig } from "./operations-loom-rig";
import { stepLoom, type LoomView } from "./operations-loom-motion";
import { pairKey, type Pair } from "./operations-relation-math";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface OperationsLoom3DProps {
  readonly members: OperationsMember[];
  readonly firstRelation: Pair[];
  readonly secondRelation: Pair[];
  readonly view: LoomView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.12, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const OPERATIONS_LOOM_3D_STAGE = {
  height: 380,
  fieldOfView: 40,
  backgroundColor: "#5a4632",
  cameraPosition: [0, 4.4, 5.6],
  lookAt: [0, 0.6, 0],
} as const;

const readKey = ({ userData: { postId } }: THREE.Object3D) => (typeof postId === "string" ? postId : null);

/** The weaving workshop in 3D: posts are members, ropes are pairs; flip and join them with the mode buttons. */
export function OperationsLoom3D({
  members,
  firstRelation,
  secondRelation,
  view,
  hint,
  tag,
  onPick,
}: OperationsLoom3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<LoomRig | null>(null);
  const viewRef = useRef<LoomView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const signature = `${join(map(members, "id"), ",")}|${join(map(firstRelation, pairKey), ",")}|${join(map(secondRelation, pairKey), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const posts = buildLoomScene(scene, root, members);
      rigRef.current = buildLoomRig(root, posts, firstRelation, secondRelation);
      const onPickForOnPick = (id: string) => onPickRef.current(id);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(posts, "hit"),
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
    // The mode and the picked post are read from a ref, so switching them never re-ties the ropes.
    [members, firstRelation, secondRelation]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active && viewRef.current.picked === null) orbit.rotation.y += 0.0015;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepLoom(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...OPERATIONS_LOOM_3D_STAGE}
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
