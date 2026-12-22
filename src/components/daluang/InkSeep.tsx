import { useRef } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import { INK_SEEP_UNIFORM } from "./paper-edge";
import { useStageMotion } from "./stage-motion";
import { ThreeSetup } from "./three-setup";

interface InkSeepProps {
  /** The scene has just been shown; the ink starts to spread from then. */
  readonly isRevealed: boolean;
}

/** Seconds the ink takes to spread from the middle of the page to its torn edge. */
const SEEP_SECONDS = 2.4;
const FULL = 1;
/** Slow to start, quick through the middle, settling at the edge: ink soaking in, not a wipe. */
const easeInAndOut = (progress: number) => progress * progress * (3 - 2 * progress);

/** Spreads the world into the page as ink spreads into bark paper, once, when the scene first shows. */
export function InkSeep({ isRevealed }: InkSeepProps) {
  const isMoving = useStageMotion();
  const startedAt = useRef<number | null>(null);
  const spread = ({ clock }: RootState) => {
    if (!isMoving) return ThreeSetup.setUniform(INK_SEEP_UNIFORM, FULL);
    if (!isRevealed) return ThreeSetup.setUniform(INK_SEEP_UNIFORM, 0);
    startedAt.current = startedAt.current ?? clock.elapsedTime;
    const progress = Math.min((clock.elapsedTime - startedAt.current) / SEEP_SECONDS, FULL);
    ThreeSetup.setUniform(INK_SEEP_UNIFORM, easeInAndOut(progress));
  };
  useFrame(spread);
  return null;
}
