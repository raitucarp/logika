"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { flatMap, join, map } from "lodash-es";
import type { EquivalenceHouse } from "@/data/schema/equivalence-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildVillageScene, type VillageRig } from "./eqv-village-scene";
import { stepVillage, type VillageFrame } from "./eqv-village-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface EqvVillage3DProps {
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
  rot: { x: 0.1, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const EQV_VILLAGE3_D_STAGE = {
  height: 380,
  fov: 40,
  backgroundColor: "#121a26",
  cameraPosition: [0, 5.2, 7.4],
  lookAt: [0, 0.3, 0],
} as const;

/** The kin village in 3D: click a house to light up its set; gathered houses stand on their kin mats. */
export function EqvVillage3D({ houses, classes, lit, focus, isGathered, hint, onPick }: EqvVillage3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<VillageRig | null>(null);
  const frameRef = useRef<VillageFrame>({ isGathered, lit: lit ? new Set(lit) : null, focus, hovered: null });
  const onPickRef = useRef(onPick);
  useEffect(() => {
    frameRef.current = { ...frameRef.current, isGathered, lit: lit ? new Set(lit) : null, focus };
  }, [isGathered, lit, focus]);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  const classKey = classes
    ? join(
        map(classes, (c) => join(c, "")),
        "|",
      )
    : "none";
  const houseKey = join(map(houses, "id"), "");

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const rig = buildVillageScene(scene, root, houses, classes);
      rigRef.current = rig;
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: flatMap(rig.houses, "hits"),
        state: orbitRef.current,
        readKey: ({ userData: { houseId } }) => (typeof houseId === "string" ? houseId : null),
        onHover: (id) => {
          frameRef.current = { ...frameRef.current, hovered: id };
        },
        onPick: (id) => onPickRef.current(id),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    [houses, classes],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rot.y += 0.0018;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    if (rigRef.current) stepVillage(rigRef.current, frameRef.current, elapsed);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...EQV_VILLAGE3_D_STAGE} deps={[classKey, houseKey]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
      </div>
    </div>
  );
}
