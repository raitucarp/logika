import type { Squares } from "./real-line-math";

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
}

export interface TagProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly size?: number;
}

export interface RealLineSquaresSvgProps {
  readonly squares: Squares;
  readonly tags: { floor: string; panel: string; overlap: string; corner: string };
}
