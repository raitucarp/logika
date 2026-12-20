"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import type { FunctionBasicsMember } from "@/data/schema/function-basics-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildMillScene, type MillRig } from "./function-basics-mill-scene";
import { stepMill, type MillView } from "./function-basics-mill-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface FunctionBasicsMill3DProps {
  readonly domain: FunctionBasicsMember[];
  readonly codomain: FunctionBasicsMember[];
  readonly view: MillView;
  readonly hint: string;
  readonly tag: string | null;
  /** `d:<id>` for a sack, `c:<id>` for a bakul. */
  readonly onPick: (key: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.1, y: 0.45 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const FUNCTION_BASICS_MILL_3D_STAGE = {
  height: 400,
  fieldOfView: 42,
  backgroundColor: "#24423f",
  cameraPosition: [0, 3.1, 6.4],
  lookAt: [0, 0.55, 0],
} as const;

const readKey = ({ userData: { pickKey } }: THREE.Object3D) => (typeof pickKey === "string" ? pickKey : null);

/** The rice mill in 3D: sacks on the loft, bakul on the floor, bamboo chutes between, the kincir turning by the river. */
export function FunctionBasicsMill3D({ domain, codomain, view, hint, tag, onPick }: FunctionBasicsMill3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<MillRig | null>(null);
  const viewRef = useRef<MillView>(view);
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
      const rig = buildMillScene(scene, root, domain, codomain);
      rigRef.current = rig;
      const onPickForOnPick = (key: string) => onPickRef.current(key);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: [...map(rig.sacks, "hit"), ...map(rig.baskets, "hit")],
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
    // Chutes, runs and the picked sack are read from a ref every frame, so only new sets rebuild the mill.
    [domain, codomain]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepMill(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...FUNCTION_BASICS_MILL_3D_STAGE}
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
