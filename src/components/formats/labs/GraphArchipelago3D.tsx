"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { flatMap, forEach, join, map } from "lodash-es";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildIslands, type IslandRig } from "./graph-island-scene";
import { anchorMap, buildLanes, stepLanes, type Lane } from "./graph-sea-lanes";
import { edgeKey } from "./graph-graph-math";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";
import type * as THREE from "three";

interface GraphArchipelago3DProps {
  readonly harbors: GraphHarbor[];
  readonly edges: GraphEdge[];
  readonly picked: string | null;
  readonly hint: string;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.1, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const GRAPH_ARCHIPELAGO_3D_STAGE = {
  height: 380,
  fieldOfView: 40,
  backgroundColor: "#0b1a26",
  cameraPosition: [0, 5.4, 5.6],
  lookAt: [0, 0, 0.2],
} as const;

const readKey = ({ userData: { harborId } }: THREE.Object3D) => (typeof harborId === "string" ? harborId : null);

/** The spice archipelago: islands are harbours, boats sail the one-way lanes; click an island. */
export function GraphArchipelago3D({ harbors, edges, picked, hint, onPick }: GraphArchipelago3DProps) {
  const orbitRef = useRef(initialOrbit());
  const islandsRef = useRef<IslandRig[]>([]);
  const lanesRef = useRef<Lane[]>([]);
  const pickedRef = useRef<string | null>(picked);
  const hoverRef = useRef<string | null>(null);
  const onPickRef = useRef(onPick);
  const setPickedRefCurrent = () => {
    pickedRef.current = picked;
  };
  useEffect(setPickedRefCurrent, [picked]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const edgeSignature = join(map(edges, edgeKey), ",");
  const harborSignature = join(map(harbors, "id"), ",");

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const islands = buildIslands(scene, root, harbors);
      islandsRef.current = islands;
      lanesRef.current = buildLanes(root, edges, anchorMap(islands));
      const onHover = (id: string | null) => {
        hoverRef.current = id;
      };
      const onPickForOnPick = (id: string) => onPickRef.current(id);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: flatMap(islands, "hits"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        islandsRef.current = [];
        lanesRef.current = [];
        hoverRef.current = null;
      };
    },
    [harbors, edges]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active && pickedRef.current === null) orbit.rotation.y += 0.002;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepLanes(lanesRef.current, pickedRef.current, elapsed);
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
    const lightIslandHalo = ({ id, haloMaterial }: IslandRig) => {
      const isPicked = pickedRef.current === id;
      const isHover = hoverRef.current === id;
      haloMaterial.color.set(isPicked ? 0xe6be5c : 0xffffff);
      const hoverOpacity = isHover ? 0.6 : 0;
      haloMaterial.opacity = isPicked ? 0.55 + pulse * 0.4 : hoverOpacity;
    };
    forEach(islandsRef.current, lightIslandHalo);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...GRAPH_ARCHIPELAGO_3D_STAGE}
        dependencies={[edgeSignature, harborSignature]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
      </div>
    </div>
  );
}
