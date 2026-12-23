import React, { useRef, type ReactNode } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import type { Group } from "three";
import { useStageMotion } from "@/components/daluang/stage-motion";
import * as Scene from "@/components/ui/Scene";
import { HarbourSetup } from "./harbour-setup";

interface BoatSwayProps {
  readonly children: ReactNode;
}

/** A moored perahu rides the small waves: a slow heave and a gentle roll, out of step so it never looks mechanical. */
const SWAY = { heave: 0.012, roll: 0.022, pitch: 0.01, heaveRate: 1.1, rollRate: 0.83, pitchRate: 1.37 } as const;

/** Rocks whatever it holds as the water moves; still when the reader asks for less motion. */
export function BoatSway({ children }: BoatSwayProps) {
  const group = useRef<Group>(null);
  const isMoving = useStageMotion();
  const rock = ({ clock }: RootState) => {
    if (!group.current || !isMoving) return;
    const time = clock.elapsedTime;
    HarbourSetup.sway(
      group.current,
      Math.sin(time * SWAY.heaveRate) * SWAY.heave,
      Math.sin(time * SWAY.rollRate + 0.7) * SWAY.roll,
      Math.sin(time * SWAY.pitchRate + 1.9) * SWAY.pitch
    );
  };
  useFrame(rock);
  return <Scene.Group ref={group}>{children}</Scene.Group>;
}
