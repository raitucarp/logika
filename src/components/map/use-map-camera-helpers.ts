import { type RefObject } from "react";
import { type Camera } from "./camera-math";

export const paint = (frame: RefObject<HTMLElement | null>, { x, y, scale }: Camera) => {
  const style = frame.current?.style;
  style?.setProperty("--tx", `${x}px`);
  style?.setProperty("--ty", `${y}px`);
  style?.setProperty("--k", `${scale}`);
};

/**
 * Moves only the stage, through its own transform. CSS variables on the frame are inherited by every element inside
 * it, so writing them on each frame made the browser restyle and repaint the whole scene while it moved.
 */
export const moveStage = (stage: Stage, { x, y, scale }: Camera) => {
  const style = stage.current?.style;
  style?.setProperty("transform", `translate3d(${x}px, ${y}px, 0) scale(${scale})`);
};

/** The layer a camera may move by itself instead of writing the frame's variables. */
export type Stage = RefObject<HTMLElement | null>;

export const paintCamera = (frame: Stage, stage: Stage | undefined, next: Camera) =>
  stage ? moveStage(stage, next) : paint(frame, next);
