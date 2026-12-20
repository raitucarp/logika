"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildLaneScene, type LaneRig } from "./count-lane-scene";
import { stepLane, type LaneView } from "./count-lane-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface CountLane3DProps {
  readonly marks: string[];
  readonly tags: string[];
  readonly view: LaneView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (x: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The camera looks at the lane from the front and a little above, along this direction; its distance is fitted every frame. */
const VIEW_DIRECTION = new THREE.Vector3(0, 2.3, 5).normalize();
/** Label glyph height in CSS pixels: a phone-width canvas, and anything wider. */
const labelPixels = (width: number) => (width < 520 ? 13 : 15);

const COUNT_LANE_3D_STAGE = {
  height: 420,
  fieldOfView: 40,
  backgroundColor: "#f1e2c4",
  cameraPosition: [0, 2.3, 5],
  lookAt: [0, 0.6, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The kampung lane in 3D: click a house to pick it; Bang Jali carries the list nobody holds from door to door. */
export function CountLane3D({ marks, tags, view, hint, tag, onPick }: CountLane3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<LaneRig | null>(null);
  const viewRef = useRef<LaneView>(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);
  const signature = `${join(marks, ",")}#${join(tags, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildLaneScene(scene, root, marks.length, marks, tags);
      const onHover = (key: number | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.houses, "hit"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Lists, the picked house and Bang Jali's walk are read from a ref each frame, so they never rebuild the lane.
    [marks, tags]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.1, Math.min(0.35, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.6, Math.min(0.6, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepLane(rig, viewRef.current, elapsed, hoverRef.current);
    if (!rig) return;
    fitCamera(camera, worldCorners(rig.bounds, root), VIEW_DIRECTION);
    sizeLabels(rig.labels, camera, canvasElement.clientHeight, labelPixels(canvasElement.clientWidth));
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...COUNT_LANE_3D_STAGE}
        dependencies={[signature]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
