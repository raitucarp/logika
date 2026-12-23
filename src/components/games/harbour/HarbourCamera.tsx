import { useEffect, useMemo } from "react";
import { useThree, type RootState } from "@react-three/fiber";
import { OrthographicCamera } from "three";
import type { HarbourLayout } from "./harbour-layout";
import { HarbourSetup } from "./harbour-setup";
import { useCameraPan, useSidewaysDrag } from "./camera-pan";
import { harbourViewFor } from "./harbour-view";

interface HarbourCameraProps {
  readonly layout: HarbourLayout;
}

const sizeOf = ({ size }: RootState) => size;
const cameraOf = ({ camera }: RootState) => camera;

/** The framing of the harbour for the board's current size; the labels read the same zoom to size their text. */
export function useHarbourView(layout: HarbourLayout) {
  const { width, height } = useThree(sizeOf);
  const pan = useCameraPan();
  return useMemo(() => harbourViewFor(layout, { width, height }, pan), [layout, width, height, pan]);
}

/**
 * Frames the whole harbour in the board, again whenever the board changes size. It runs after the stage's own aim,
 * so its framing is the one that stays. On a phone it also lets a sideways drag slide the harbour.
 */
export function HarbourCamera({ layout }: HarbourCameraProps) {
  const camera = useThree(cameraOf);
  const view = useHarbourView(layout);
  useSidewaysDrag(view);
  const frame = () => {
    if (camera instanceof OrthographicCamera) HarbourSetup.frameCamera(camera, view);
  };
  useEffect(frame, [camera, view]);
  return null;
}
