"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import type { FnbMember } from "@/data/schema/function-basics-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildMillScene, type MillRig } from "./fnb-mill-scene";
import { stepMill, type MillView } from "./fnb-mill-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface FnbMill3DProps {
  readonly domain: FnbMember[];
  readonly codomain: FnbMember[];
  readonly view: MillView;
  readonly hint: string;
  readonly tag: string | null;
  /** `d:<id>` for a sack, `c:<id>` for a bakul. */
  readonly onPick: (key: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.1, y: 0.45 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The rice mill in 3D: sacks on the loft, bakul on the floor, bamboo chutes between, the kincir turning by the river. */
export function FnbMill3D({ domain, codomain, view, hint, tag, onPick }: FnbMill3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<MillRig | null>(null);
  const viewRef = useRef<MillView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(map(domain, "id"), ",")}|${join(map(codomain, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const rig = buildMillScene(scene, root, domain, codomain);
      rigRef.current = rig;
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: [...map(rig.sacks, "hit"), ...map(rig.baskets, "hit")],
        state: orbitRef.current,
        readKey: ({ userData: { pickKey } }: THREE.Object3D) => (typeof pickKey === "string" ? pickKey : null),
        onHover: () => undefined,
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Chutes, runs and the picked sack are read from a ref every frame, so only new sets rebuild the mill.
    [domain, codomain]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepMill(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={400}
        fov={42}
        backgroundColor="#24423f"
        cameraPosition={[0, 3.1, 6.4]}
        lookAt={[0, 0.55, 0]}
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
