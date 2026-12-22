import React, { useContext, useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { EffectComposerContext } from "@react-three/postprocessing";
import type { Texture } from "three";
import * as Scene from "@/components/ui/Scene";
import { DaluangInkEffect, type InkDetail } from "./ink-effect";
import { ThreeSetup } from "./three-setup";

interface DaluangInkProps {
  readonly detail: InkDetail;
}

/** The fibres of the paper the whole scene is drawn on: the height map of the painted daluang texture. */
const PAPER_FIBRE = "/images/tekstur/peta/serat-daluang-tinggi.webp";

const repeatAcrossScreen = (fibre: Texture) => ThreeSetup.repeatEverywhere(fibre);
/** The effect is disposed by this component, not by React Three Fiber. */
const KEEP_ON_UNMOUNT = null;

/** Contours, hatching and paper fibre over a scene; place it last among the finishing passes. */
export function DaluangInk({ detail }: DaluangInkProps) {
  const { normalPass } = useContext(EffectComposerContext);
  const fibre = useTexture(PAPER_FIBRE, repeatAcrossScreen);
  const normals = normalPass?.texture ?? null;
  const { hasCreases, hasHatching, hasPaperEdge, hasInkLines } = detail;
  const effect = useMemo(
    () => new DaluangInkEffect(normals, fibre, { hasCreases, hasHatching, hasPaperEdge, hasInkLines }),
    [normals, fibre, hasCreases, hasHatching, hasPaperEdge, hasInkLines]
  );
  const disposeLater = () => () => effect.dispose();
  useEffect(disposeLater, [effect]);
  return <Scene.Primitive object={effect} dispose={KEEP_ON_UNMOUNT} />;
}
