import React, { useEffect, useMemo } from "react";
import * as Scene from "@/components/ui/Scene";
import { InkRampEffect } from "./ink-ramp-effect";

/** How far colours move toward the inks: most of the way, so the palette holds without flattening every texture. */
const RAMP_STRENGTH = 0.8;
/** The effect is disposed by this component, not by React Three Fiber. */
const KEEP_ON_UNMOUNT = null;

/** Pulls every colour of a scene toward the few inks it may be painted with. */
export function DaluangInkRamp() {
  const effect = useMemo(() => new InkRampEffect(RAMP_STRENGTH), []);
  const disposeLater = () => () => effect.dispose();
  useEffect(disposeLater, [effect]);
  return <Scene.Primitive object={effect} dispose={KEEP_ON_UNMOUNT} />;
}
