"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { flatMap, join, map } from "lodash-es";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildVillageScene, type VillageRig } from "./equivalence-village-scene";
import { stepVillage, type VillageFrame } from "./equivalence-village-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";
import type * as THREE from "three";

interface EquivalenceVillage3DProps {
  readonly houses: EquivalenceHouse[];
  /** Kin groups when the relation is an equivalence, else `null`. */
  readonly classes: string[][] | null;
  /** Members of [focus]_R, or `null`. */
  readonly lit: string[] | null;
  readonly focus: string | null;
  readonly isGathered: boolean;
  readonly hint: string;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.1, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const EQUIVALENCE_VILLAGE_3D_STAGE = {
  height: 380,
  fieldOfView: 40,
  backgroundColor: "#121a26",
  cameraPosition: [0, 5.2, 7.4],
  lookAt: [0, 0.3, 0],
} as const;

const joinClassMembers = (classMembers: string[]) => join(classMembers, "");
const readKey = ({ userData: { houseId } }: THREE.Object3D) => (typeof houseId === "string" ? houseId : null);

/** The kin village in 3D: click a house to light up its set; gathered houses stand on their kin mats. */
export function EquivalenceVillage3D({
  houses,
  classes,
  lit,
  focus,
  isGathered,
  hint,
  onPick,
}: EquivalenceVillage3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<VillageRig | null>(null);
  const frameRef = useRef<VillageFrame>({ isGathered, lit: lit ? new Set(lit) : null, focus, hovered: null });
  const onPickRef = useRef(onPick);
  const setFrameRefCurrent = () => {
    frameRef.current = { ...frameRef.current, isGathered, lit: lit ? new Set(lit) : null, focus };
  };
  useEffect(setFrameRefCurrent, [isGathered, lit, focus]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const classKey = classes ? join(map(classes, joinClassMembers), "|") : "none";
  const houseKey = join(map(houses, "id"), "");

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const rig = buildVillageScene(scene, root, houses, classes);
      rigRef.current = rig;
      const onHover = (id: string | null) => {
        frameRef.current = { ...frameRef.current, hovered: id };
      };
      const onPickForOnPick = (id: string) => onPickRef.current(id);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: flatMap(rig.houses, "hits"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    [houses, classes]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rotation.y += 0.0018;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    if (rigRef.current) stepVillage(rigRef.current, frameRef.current, elapsed);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...EQUIVALENCE_VILLAGE_3D_STAGE}
        dependencies={[classKey, houseKey]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
      </div>
    </div>
  );
}
