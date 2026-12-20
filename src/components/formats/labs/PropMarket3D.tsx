"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { filter, join, map } from "lodash-es";
import type { PropertiesArrow, PropertiesStall } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildMarketScene } from "./prop-market-scene";
import { paintRibbons, type Ribbon } from "./prop-market-ribbons";
import type { GraphFocus } from "./prop-witness";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface PropMarket3DProps {
  readonly stalls: PropertiesStall[];
  readonly rel: PropertiesArrow[];
  readonly focus: GraphFocus | null;
  readonly hint: string;
  readonly inspectPrefix: string;
}

const PROP_MARKET3_D_STAGE = {
  height: 360,
  fov: 40,
  backgroundColor: "#121a26",
  cameraPosition: [0, 4.3, 6.6],
  lookAt: [0, 0.7, 0],
} as const;

/** The market square in 3D: arrows are ribbons arching between stall roofs, loops are petals on a roof. */
export function PropMarket3D({ stalls, rel, focus, hint, inspectPrefix }: PropMarket3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rot: { x: 0.12, y: 0 } });
  const ribbonsRef = useRef<Ribbon[]>([]);
  const focusRef = useRef<GraphFocus | null>(focus);
  const hoverRef = useRef<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  const relKey = join(
    map(rel, (a) => join(a, ">")),
    ",",
  );
  const stallKey = join(map(stalls, "id"), ",");

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const ribbons = buildMarketScene(scene, root, stalls, rel);
      ribbonsRef.current = ribbons;
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(filter(ribbons, "isPresent"), "tube"),
        state: orbitRef.current,
        readKey: ({ userData: { ribbonKey } }) => (typeof ribbonKey === "string" ? ribbonKey : null),
        onHover: (key) => {
          hoverRef.current = key;
          setHovered(key);
        },
        onPick: () => undefined,
      });
      return () => {
        detach();
        ribbonsRef.current = [];
        hoverRef.current = null;
        setHovered(null);
      };
    },
    // The spotlight (focus) is read from a ref, so a new badge choice never rebuilds the scene.
    [stalls, rel],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rot.y += 0.0025;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    paintRibbons(ribbonsRef.current, focusRef.current, hoverRef.current, elapsed);
  }, []);

  const [hx, hy] = hovered ? hovered.split(">") : [];

  const hoveredTex = `\\langle ${hx}, ${hy} \\rangle \\in R`;
  const hoverCaption =
    hovered !== null ? (
      <span className={LAB_LOOKS.stageTag}>
        {inspectPrefix} <MathTex tex={hoveredTex} />
      </span>
    ) : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...PROP_MARKET3_D_STAGE} deps={[relKey, stallKey]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {hoverCaption}
      </div>
    </div>
  );
}
