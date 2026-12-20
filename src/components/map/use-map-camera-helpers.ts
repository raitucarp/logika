import { type RefObject } from "react";
import { type Camera } from "./camera-math";

export const paint = (frame: RefObject<HTMLElement | null>, { x, y, scale }: Camera) => {
  const style = frame.current?.style;
  style?.setProperty("--tx", `${x}px`);
  style?.setProperty("--ty", `${y}px`);
  style?.setProperty("--k", `${scale}`);
};
