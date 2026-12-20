"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { map, noop, split, toNumber } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildTriplesScene, type TriplesRig } from "./zig-triples-scene";
import { stepTriples, type TriplesView } from "./zig-triples-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface Cell {
  row: number;
  layer: number;
}

interface ZigTriples3DProps {
  readonly view: TriplesView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (cell: Cell) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The camera looks down at the field from the front, along this direction; its distance is fitted every frame. */
const VIEW_DIRECTION = new THREE.Vector3(0, 4.4, 5.2).normalize();
/** Label glyph height in CSS pixels: a phone-width canvas, and anything wider. */
const labelPixels = (width: number) => (width < 520 ? 13 : 15);

const readCell = ({ userData }: THREE.Object3D) => {
  const key = userData.key;
  if (typeof key !== "string") return null;
  const [row, layer] = map(split(key, ","), toNumber);
  return { row, layer };
};

const ZIG_TRIPLES_3D_STAGE = {
  height: 420,
  fieldOfView: 40,
  backgroundColor: "#cfe4ea",
  cameraPosition: [0, 4.4, 5.2],
  lookAt: [0, 0, 0],
} as const;

/** The big salt field of triples: rows named by pairs in zig-zag order, columns by k; click a pan to choose its triple. */
export function ZigTriples3D({ view, hint, tag, onPick }: ZigTriples3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<TriplesRig | null>(null);
  const viewRef = useRef<TriplesView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);
  const { rows, columns } = view;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildTriplesScene(scene, root, rows, columns);
      const onPickForOnPick = (cell: Cell) => onPickRef.current(cell);
      const detach = attachOrbitPick<{ row: number; layer: number }>({
        canvasElement,
        camera,
        targets: map(rigRef.current.cells, "hit"),
        state: orbitRef.current,
        readKey: readCell,
        onHover: noop,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Heaps and the chosen pan are read from a ref, so raising a heap never rebuilds the field.
    [rows, columns]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.1, Math.min(0.45, orbit.rotation.x));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepTriples(rig, viewRef.current, elapsed);
    if (!rig) return;
    fitCamera(camera, worldCorners(rig.bounds, root), VIEW_DIRECTION);
    sizeLabels(rig.labels, camera, canvasElement.clientHeight, labelPixels(canvasElement.clientWidth));
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...ZIG_TRIPLES_3D_STAGE}
        dependencies={[rows, columns]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
