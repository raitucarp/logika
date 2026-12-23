import React, { useContext, useEffect, useMemo } from "react";
import { EffectComposerContext } from "@react-three/postprocessing";
import * as Scene from "@/components/ui/Scene";
import type { InkDetail } from "./ink-detail";
import { DaluangInkEffect } from "./ink-effect";
import { SMOOTH_PAPER, usePaperFibre } from "./paper-fibre";
import { ThreeSetup } from "./three-setup";

interface DaluangInkProps {
  readonly detail: InkDetail;
}

/** The effect is disposed by this component, not by React Three Fiber. */
const KEEP_ON_UNMOUNT = null;

/**
 * Contours, hatching and paper fibre over a scene; place it last among the finishing passes. The pass draws from
 * the first frame on smooth paper and takes the fibre when it arrives, so the scene never waits for a texture here.
 */
export function DaluangInk({ detail }: DaluangInkProps) {
  const { normalPass } = useContext(EffectComposerContext);
  const fibre = usePaperFibre();
  const normals = normalPass?.texture ?? null;
  const { hasCreases, hasHatching, hasPaperEdge, hasInkLines, hasFoundation } = detail;
  const effect = useMemo(
    () =>
      new DaluangInkEffect(normals, SMOOTH_PAPER, {
        hasCreases,
        hasHatching,
        hasPaperEdge,
        hasInkLines,
        hasFoundation,
      }),
    [normals, hasCreases, hasHatching, hasPaperEdge, hasInkLines, hasFoundation]
  );
  const showFibre = () => {
    const fibreUniform = effect.uniforms.get("paperFibre");
    if (fibreUniform) ThreeSetup.setTextureUniform(fibreUniform, fibre);
  };
  useEffect(showFibre, [effect, fibre]);
  const disposeLater = () => () => effect.dispose();
  useEffect(disposeLater, [effect]);
  return <Scene.Primitive object={effect} dispose={KEEP_ON_UNMOUNT} />;
}
