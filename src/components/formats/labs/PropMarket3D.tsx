"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { filter, join, map, noop } from "lodash-es";
import type { PropertiesArrow, PropertiesStall } from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildMarketScene } from "./prop-market-scene";
import { paintRibbons, type Ribbon } from "./prop-market-ribbons";
import type { GraphFocus } from "./prop-witness";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import type * as THREE from "three";

interface PropMarket3DProps {
  readonly stalls: PropertiesStall[];
  readonly relation: PropertiesArrow[];
  readonly focus: GraphFocus | null;
  readonly hint: string;
  readonly inspectPrefix: string;
}

const PROP_MARKET_3D_STAGE = {
  height: 360,
  fieldOfView: 40,
  backgroundColor: "#121a26",
  cameraPosition: [0, 4.3, 6.6],
  lookAt: [0, 0.7, 0],
} as const;

const readKey = ({ userData: { ribbonKey } }: THREE.Object3D) => (typeof ribbonKey === "string" ? ribbonKey : null);

/** The market square in 3D: arrows are ribbons arching between stall roofs, loops are petals on a roof. */
export function PropMarket3D({ stalls, relation, focus, hint, inspectPrefix }: PropMarket3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rotation: { x: 0.12, y: 0 } });
  const ribbonsRef = useRef<Ribbon[]>([]);
  const focusRef = useRef<GraphFocus | null>(focus);
  const hoverRef = useRef<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const setFocusRefCurrent = () => {
    focusRef.current = focus;
  };
  useEffect(setFocusRefCurrent, [focus]);
  const joinArrow = (arrow: PropertiesArrow) => join(arrow, ">");

  const relationKey = join(map(relation, joinArrow), ",");
  const stallKey = join(map(stalls, "id"), ",");

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const ribbons = buildMarketScene(scene, root, stalls, relation);
      ribbonsRef.current = ribbons;
      const onHover = (key: string | null) => {
        hoverRef.current = key;
        setHovered(key);
      };
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(filter(ribbons, "isPresent"), "tube"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: noop,
      });
      return () => {
        detach();
        ribbonsRef.current = [];
        hoverRef.current = null;
        setHovered(null);
      };
    },
    // The spotlight (focus) is read from a ref, so a new badge choice never rebuilds the scene.
    [stalls, relation]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rotation.y += 0.0025;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    paintRibbons(ribbonsRef.current, focusRef.current, hoverRef.current, elapsed);
  }, []);

  const [hoveredFrom, hoveredTo] = hovered ? hovered.split(">") : [];

  const hoveredTex = `\\langle ${hoveredFrom}, ${hoveredTo} \\rangle \\in R`;
  const hoverCaption =
    hovered !== null ? (
      <span className={LAB_LOOKS.stageTag}>
        {inspectPrefix} <MathTex tex={hoveredTex} />
      </span>
    ) : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...PROP_MARKET_3D_STAGE}
        dependencies={[relationKey, stallKey]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {hoverCaption}
      </div>
    </div>
  );
}
