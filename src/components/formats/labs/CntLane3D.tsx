"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildLaneScene, type LaneRig } from "./cnt-lane-scene";
import { stepLane, type LaneView } from "./cnt-lane-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { lab } from "./lab.styles";

interface CntLane3DProps {
  readonly marks: string[];
  readonly tags: string[];
  readonly view: LaneView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (x: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The camera looks at the lane from the front and a little above, along this direction; its distance is fitted every frame. */
const VIEW_DIR = new THREE.Vector3(0, 2.3, 5).normalize();
/** Label glyph height in CSS pixels: a phone-width canvas, and anything wider. */
const labelPx = (width: number) => (width < 520 ? 13 : 15);

/** The kampung lane in 3D: click a house to pick it; Bang Jali carries the list nobody holds from door to door. */
export function CntLane3D({ marks, tags, view, hint, tag, onPick }: CntLane3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<LaneRig | null>(null);
  const viewRef = useRef<LaneView>(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  const sig = `${join(marks, ",")}#${join(tags, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildLaneScene(scene, root, marks.length, marks, tags);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.houses, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null),
        onHover: (key) => { hoverRef.current = key; },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Lists, the picked house and Bang Jali's walk are read from a ref each frame, so they never rebuild the lane.
    [marks, tags]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.1, Math.min(0.35, orbit.rot.x));
    orbit.rot.y = Math.max(-0.6, Math.min(0.6, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepLane(rig, viewRef.current, elapsed, hoverRef.current);
    if (!rig) return;
    fitCamera(camera, worldCorners(rig.bounds, root), VIEW_DIR);
    sizeLabels(rig.labels, camera, domElement.clientHeight, labelPx(domElement.clientWidth));
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={420}
        fov={40}
        backgroundColor="#f1e2c4"
        cameraPosition={[0, 2.3, 5]}
        lookAt={[0, 0.6, 0]}
        deps={[sig]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
