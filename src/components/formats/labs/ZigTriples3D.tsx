"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { map, split, toNumber } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildTriplesScene, type TriplesRig } from "./zig-triples-scene";
import { stepTriples, type TriplesView } from "./zig-triples-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { lab } from "./lab.styles";

interface ZigTriples3DProps {
  readonly view: TriplesView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (cell: { readonly row: number; readonly k: number }) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The camera looks down at the field from the front, along this direction; its distance is fitted every frame. */
const VIEW_DIR = new THREE.Vector3(0, 4.4, 5.2).normalize();
/** Label glyph height in CSS pixels: a phone-width canvas, and anything wider. */
const labelPx = (width: number) => (width < 520 ? 13 : 15);

const readCell = ({ userData }: THREE.Object3D) => {
  const key = userData.key;
  if (typeof key !== "string") return null;
  const [row, k] = map(split(key, ","), toNumber);
  return { row, k };
};

/** The big salt field of triples: rows named by pairs in zig-zag order, columns by k; click a pan to choose its triple. */
export function ZigTriples3D({ view, hint, tag, onPick }: ZigTriples3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<TriplesRig | null>(null);
  const viewRef = useRef<TriplesView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  const { rows, columns } = view;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildTriplesScene(scene, root, rows, columns);
      const detach = attachOrbitPick<{ row: number; k: number }>({
        domElement,
        camera,
        targets: map(rigRef.current.cells, "hit"),
        state: orbitRef.current,
        readKey: readCell,
        onHover: () => undefined,
        onPick: (cell) => onPickRef.current(cell),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Heaps and the chosen pan are read from a ref, so raising a heap never rebuilds the field.
    [rows, columns]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.1, Math.min(0.45, orbit.rot.x));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepTriples(rig, viewRef.current, elapsed);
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
        backgroundColor="#cfe4ea"
        cameraPosition={[0, 4.4, 5.2]}
        lookAt={[0, 0, 0]}
        deps={[rows, columns]}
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
