import { flatMap, map, max, min } from "lodash-es";
import type { IsoStage } from "../engine";
import type { Spec } from "./types";

/**
 * Frames the whole diorama (walls, vortex, plaques, lamp) inside the view,
 * leaving the top ~15% free for the HUD chips. Works for wide (16:9) and
 * portrait (4:5) canvases: the stage widens portrait views itself, so the
 * half-height is chosen for the canvas shape the level opens on.
 */

const SQRT2 = Math.SQRT2;
const SQRT6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
const MARGIN = 0.35;

/** Screen coordinates of a world point under the true isometric camera. */
const screenOf = ([x, y, z]: [number, number, number]) => [(x - z) / SQRT2, (2 * y - x - z) / SQRT6] as const;

export const WALL_TOP = 1.75;
export const VORTEX_AT: [number, number, number] = [-0.72, 2.35, -0.72];

/** Width / height of the canvas (16:9 when it is not laid out yet). */
export const canvasAspect = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 16 / 9;
};

/** In-world text grows on portrait phones, where the board is fitted to the narrow width. */
export const textScale = (stage: IsoStage) => (canvasAspect(stage) < 1.1 ? 1.3 : 1);

export function frameView(stage: IsoStage, spec: Spec) {
  const [cols, rows] = spec.size;
  const corners: [number, number][] = [
    [-0.9, -0.9],
    [cols + 0.65, -0.9],
    [-0.9, rows + 0.65],
    [cols - 0.1, rows - 0.1],
  ];
  const points: [number, number, number][] = [
    ...flatMap(corners, ([x, z]): [number, number, number][] => [
      [x, -0.95, z],
      [x, WALL_TOP, z],
    ]),
    [VORTEX_AT[0], VORTEX_AT[1] + 0.75, VORTEX_AT[2]],
    ...flatMap([...map(spec.cabinets, "at"), ...(spec.spots ?? [])], ([x, z]): [number, number, number][] => [
      [x - 1, 2.25, z + 1],
      [x + 1, 2.25, z - 1],
    ]),
  ];
  const screen = map(points, screenOf);
  const xs = map(screen, (p) => p[0]);
  const ys = map(screen, (p) => p[1]);
  const [x0, x1, y0, y1] = [min(xs) ?? 0, max(xs) ?? 0, min(ys) ?? 0, max(ys) ?? 0];
  const width = x1 - x0 + MARGIN * 2;
  const height = y1 - y0 + MARGIN * 2;

  const aspect = canvasAspect(stage);
  // The stage shows `half` = halfHeight × (portrait ? 1.25 / aspect : 1) above and below the centre.
  const widen = aspect < 1.1 ? 1.25 / aspect : 1;
  const half = Math.max(width / 2 / aspect, height / (2 - HUD_SHARE * 2));
  const halfHeight = half / widen;

  // Centre the content in the part of the view below the HUD.
  const sx = (x0 + x1) / 2;
  const sy = (y0 + y1) / 2 + HUD_SHARE * half;
  const center = { x: (sx * SQRT2 - sy * SQRT6) / 2, z: (-sx * SQRT2 - sy * SQRT6) / 2 };
  stage.setView(center, halfHeight);
}
