"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { flatMap, forEach, join, map } from "lodash-es";
import type { GraphEdge, GraphHarbor } from "@/data/schema/graphs-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildIslands, type IslandRig } from "./grf-island-scene";
import { anchorMap, buildLanes, stepLanes, type Lane } from "./grf-sea-lanes";
import { edgeKey } from "./grf-graph-math";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface GrfArchipelago3DProps {
  readonly harbors: GraphHarbor[];
  readonly edges: GraphEdge[];
  readonly picked: string | null;
  readonly hint: string;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.1, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const GRF_ARCHIPELAGO3_D_STAGE = {
  height: 380,
  fov: 40,
  backgroundColor: "#0b1a26",
  cameraPosition: [0, 5.4, 5.6],
  lookAt: [0, 0, 0.2],
} as const;

/** The spice archipelago: islands are harbours, boats sail the one-way lanes; click an island. */
export function GrfArchipelago3D({ harbors, edges, picked, hint, onPick }: GrfArchipelago3DProps) {
  const orbitRef = useRef(initialOrbit());
  const islandsRef = useRef<IslandRig[]>([]);
  const lanesRef = useRef<Lane[]>([]);
  const pickedRef = useRef<string | null>(picked);
  const hoverRef = useRef<string | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => {
    pickedRef.current = picked;
  }, [picked]);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  const edgeSig = join(map(edges, edgeKey), ",");
  const harborSig = join(map(harbors, "id"), ",");

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const islands = buildIslands(scene, root, harbors);
      islandsRef.current = islands;
      lanesRef.current = buildLanes(root, edges, anchorMap(islands));
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: flatMap(islands, "hits"),
        state: orbitRef.current,
        readKey: ({ userData: { harborId } }) => (typeof harborId === "string" ? harborId : null),
        onHover: (id) => {
          hoverRef.current = id;
        },
        onPick: (id) => onPickRef.current(id),
      });
      return () => {
        detach();
        islandsRef.current = [];
        lanesRef.current = [];
        hoverRef.current = null;
      };
    },
    [harbors, edges],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active && pickedRef.current === null) orbit.rot.y += 0.002;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepLanes(lanesRef.current, pickedRef.current, elapsed);
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
    forEach(islandsRef.current, ({ id, haloMat }) => {
      const isPicked = pickedRef.current === id;
      const isHover = hoverRef.current === id;
      haloMat.color.set(isPicked ? 0xe6be5c : 0xffffff);
      const hoverOpacity = isHover ? 0.6 : 0;
      haloMat.opacity = isPicked ? 0.55 + pulse * 0.4 : hoverOpacity;
    });
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...GRF_ARCHIPELAGO3_D_STAGE} deps={[edgeSig, harborSig]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
      </div>
    </div>
  );
}
