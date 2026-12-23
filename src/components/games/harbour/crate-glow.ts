import { useRef, type RefObject } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import type { Object3D } from "three";
import { useStageMotion } from "@/components/daluang/stage-motion";
import { HarbourSetup } from "./harbour-setup";

/** How far the other crates darken while one is chosen, so the eye goes straight to the chosen one. */
const SHADE_SHARE = 0.38;
const GLOW = { steady: 1.1, low: 0.55, swing: 0.9, beat: 4 } as const;
const UNSET = -1;

/** Pulses the chosen crate's gilded rim, softly and steadily when the reader asks for less motion. */
export function useRimPulse(rim: RefObject<Object3D | null>): void {
  const isMoving = useStageMotion();
  const pulse = ({ clock }: RootState) => {
    if (!rim.current) return;
    const beat = (Math.sin(clock.elapsedTime * GLOW.beat) + 1) / 2;
    HarbourSetup.glow(rim.current, isMoving ? GLOW.low + beat * GLOW.swing : GLOW.steady);
  };
  useFrame(pulse);
}

/** Dims a crate's body while another crate is chosen, and gives it back its colour afterwards. */
export function useCrateDimming(body: RefObject<Object3D | null>, isDimmed: boolean): void {
  const shown = useRef(UNSET);
  const shade = () => {
    const share = isDimmed ? SHADE_SHARE : 0;
    if (!body.current || (share === shown.current && !isDimmed)) return;
    shown.current = share;
    HarbourSetup.darken(body.current, share);
  };
  useFrame(shade);
}
