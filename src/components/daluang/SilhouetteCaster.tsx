import React, { useRef } from "react";
import { useFrame, type RootState } from "@react-three/fiber";
import type { Group } from "three";
import * as Scene from "@/components/ui/Scene";
import { ThreeSetup } from "./three-setup";

/** Seconds between looks at the group: parts that arrive late (a texture, a pose) are marked within this time. */
const MARK_SECONDS = 0.5;

/**
 * Marks everything inside as a silhouette caster: under the foundation its shadow falls as solid black ink, as a banana
 * leaf's does in a drawn page (see silhouette.ts). Elsewhere it changes nothing.
 */
export function SilhouetteCaster({ children }: React.PropsWithChildren) {
  const group = useRef<Group>(null);
  const lastMarked = useRef(-MARK_SECONDS);
  const mark = ({ clock }: RootState) => {
    const current = group.current;
    if (!current || clock.elapsedTime - lastMarked.current < MARK_SECONDS) return;
    lastMarked.current = clock.elapsedTime;
    ThreeSetup.markSilhouette(current);
  };
  useFrame(mark);
  return <Scene.Group ref={group}>{children}</Scene.Group>;
}
