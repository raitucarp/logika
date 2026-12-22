import { indexOf, max } from "lodash-es";
import type { TextureDetail } from "./texture-detail";

/** How much a device can draw: strong and medium differ in sharpness and shadows, weak drops the soft extras. */
export type GraphicsQuality = "strong" | "medium" | "weak";

export interface QualitySettings {
  /** Lowest and highest pixel ratio; the stage picks within it. */
  readonly pixelRatio: [number, number];
  readonly shadowMapSize: number;
  readonly hasAmbientOcclusion: boolean;
  readonly hasBloom: boolean;
  readonly multisampling: number;
  /** Ink lines where surfaces fold, drawn from a normal buffer; silhouettes are always drawn. */
  readonly hasCreaseLines: boolean;
  readonly hasHatching: boolean;
  /** Wind, smoke, birds and seeping ink; at the weakest quality the scene holds still. */
  readonly hasMotion: boolean;
  /** Full maps only where a device can afford them; the light copy shows first everywhere. */
  readonly textureDetail: TextureDetail;
}

export const QUALITY_SETTINGS: Readonly<Record<GraphicsQuality, QualitySettings>> = {
  strong: {
    pixelRatio: [1, 2],
    shadowMapSize: 2048,
    hasAmbientOcclusion: true,
    hasBloom: true,
    multisampling: 4,
    hasCreaseLines: true,
    hasHatching: true,
    hasMotion: true,
    textureDetail: "full",
  },
  medium: {
    pixelRatio: [1, 1.5],
    shadowMapSize: 1024,
    hasAmbientOcclusion: true,
    hasBloom: true,
    multisampling: 0,
    hasCreaseLines: true,
    hasHatching: false,
    hasMotion: true,
    textureDetail: "small",
  },
  weak: {
    pixelRatio: [0.75, 1],
    shadowMapSize: 512,
    hasAmbientOcclusion: false,
    hasBloom: false,
    multisampling: 0,
    hasCreaseLines: false,
    hasHatching: false,
    hasMotion: false,
    textureDetail: "small",
  },
};

/** From the lightest to the richest. */
export const QUALITY_ORDER: readonly GraphicsQuality[] = ["weak", "medium", "strong"];

/** One step lighter, or the same when already the lightest. */
export const lighterQuality = (quality: GraphicsQuality): GraphicsQuality =>
  QUALITY_ORDER[max([0, indexOf(QUALITY_ORDER, quality) - 1]) ?? 0];

/** Whether this browser can draw WebGL 2 at all; without it a scene shows its still picture instead. */
export function canDrawWebGl(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}
