"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { READING_SCALE } from "./reading-scale";
import type { FieldSize } from "./sample-layout-types";

/** Below this screen width the middle and near views stand in one column. */
const NARROW_BELOW = 480;
/** The height kept for the switches, the note above the drawing and a little paper round it. */
const ROOM_ROUND_DRAWING = 150;
/** Below this scale secondary words (counts, class titles) are left out, so names keep their room. */
const COMPACT_BELOW = READING_SCALE;
const SMALLEST_HEIGHT = 360;

/** What a drawing has to fit in: the frame's width, the screen's height, and whether the screen is a phone's. */
export interface FrameRoom {
  readonly width: number;
  readonly height: number;
  readonly isNarrow: boolean;
}

/** Before the frame is measured, a desktop screen is assumed, as the page is built. */
const UNMEASURED: FrameRoom = { width: 1200, height: 900, isNarrow: false };

export const FrameRoomContext = createContext<FrameRoom>(UNMEASURED);

/** Measures the frame and the screen, and keeps the measure current as either changes. */
export function useFrameRoom() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<FrameRoom>(UNMEASURED);
  const watchRoom = () => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => {
      const { clientWidth } = frame;
      const { innerWidth, innerHeight } = window;
      const height = Math.max(SMALLEST_HEIGHT, innerHeight - ROOM_ROUND_DRAWING);
      if (clientWidth > 0) setRoom({ width: clientWidth, height, isNarrow: innerWidth < NARROW_BELOW });
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(frame);
    window.addEventListener("resize", measure);
    measure();
    const stopWatching = () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
    };
    return stopWatching;
  };
  useEffect(watchRoom, []);
  return { frameRef, room };
}

/**
 * How much a drawing is shrunk to show whole: to the frame's width always, and to the screen's height when it is wide.
 * A column runs down the page and is read by scrolling, so its height is left alone.
 */
export const fitScaleOf = ({ width, height }: FieldSize, room: FrameRoom, isColumn: boolean) => {
  const heightFit = isColumn ? 1 : room.height / height;
  return Math.min(1, room.width / width, heightFit);
};

/** Whether a wide drawing would have to shrink past the reading scale, or the screen is a phone's. */
export const needsColumn = (size: FieldSize, room: FrameRoom) =>
  room.isNarrow || fitScaleOf(size, room, false) < READING_SCALE;

/** The scale a drawing is shown at in the frame it is drawn in. */
export function useFieldFit(size: FieldSize, isColumn: boolean) {
  const room = useContext(FrameRoomContext);
  const scale = fitScaleOf(size, room, isColumn);
  return { scale, isCompact: scale < COMPACT_BELOW };
}
