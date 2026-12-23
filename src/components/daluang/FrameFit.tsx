import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeSetup } from "./three-setup";

/** The drawing's width and height on screen at zoom 1, and how far below the middle of the frame its middle sits, as a
 * share of the frame's height (a roof with smoke and birds above it sits high). */
export type FrameExtent = readonly [number, number, number];

interface FrameFitProps {
  /** The drawing's size on screen at zoom 1 and how far its middle sits off the frame's. */
  readonly extent: FrameExtent;
}

/** At most this share of the frame's width: a page keeps a margin of paper beside the drawing. */
const WIDEST_SHARE = 0.92;
/** At most this share of its height, so the roof and the torn foot of the page both stay in. */
const TALLEST_SHARE = 0.92;

/**
 * Fondasi: zooms an isometric world so it fills its frame, as large as the frame allows on any screen, instead of one
 * fixed zoom that leaves a wide frame half empty and crops a phone's to a corner.
 */
export function FrameFit({ extent }: FrameFitProps) {
  const { camera, size } = useThree();
  const [extentWidth, extentHeight, rise] = extent;
  const { width, height } = size;
  const fit = () => {
    const zoom = Math.min((width * WIDEST_SHARE) / extentWidth, (height * TALLEST_SHARE) / extentHeight);
    ThreeSetup.zoomTo(camera, zoom);
    ThreeSetup.shiftView(camera, width, height, rise);
    return () => ThreeSetup.shiftView(camera, width, height, 0);
  };
  useEffect(fit, [camera, width, height, extentWidth, extentHeight, rise]);
  return null;
}
