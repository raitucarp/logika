"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import type { OpsMember } from "@/data/schema/operations-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildLoomScene } from "./ops-loom-scene";
import { buildLoomRig, type LoomRig } from "./ops-loom-rig";
import { stepLoom, type LoomView } from "./ops-loom-motion";
import { pairKey, type Pair } from "./ops-relation-math";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface OpsLoom3DProps {
  readonly members: OpsMember[];
  readonly r: Pair[];
  readonly s: Pair[];
  readonly view: LoomView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.12, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The weaving workshop in 3D: posts are members, ropes are pairs; flip and join them with the mode buttons. */
export function OpsLoom3D({ members, r, s, view, hint, tag, onPick }: OpsLoom3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<LoomRig | null>(null);
  const viewRef = useRef<LoomView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(map(members, "id"), ",")}|${join(map(r, pairKey), ",")}|${join(map(s, pairKey), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const posts = buildLoomScene(scene, root, members);
      rigRef.current = buildLoomRig(root, posts, r, s);
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(posts, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { postId } }: THREE.Object3D) => (typeof postId === "string" ? postId : null),
        onHover: () => undefined,
        onPick: (id) => onPickRef.current(id),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // The mode and the picked post are read from a ref, so switching them never re-ties the ropes.
    [members, r, s]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active && viewRef.current.picked === null) orbit.rot.y += 0.0015;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepLoom(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={380}
        fov={40}
        backgroundColor="#5a4632"
        cameraPosition={[0, 4.4, 5.6]}
        lookAt={[0, 0.6, 0]}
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
