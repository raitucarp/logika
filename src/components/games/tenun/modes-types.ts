import type { Dimensions } from "./plan-parts";

export type ToolSignSlots = Record<"key" | "glyph" | "name", string | number>;

export interface SeenState {
  aspect: number;
  dimensions: Dimensions | null;
}
