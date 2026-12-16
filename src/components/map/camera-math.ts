/** Pure camera arithmetic for the world map: screen = world × k + (x, y). */
import { clamp } from "lodash-es";

export interface Cam {
  x: number;
  y: number;
  k: number;
}
export interface Size {
  w: number;
  h: number;
  /** How far in a world may be zoomed, in frames covered; 3.2 unless the world says otherwise. */
  depth?: number;
}

/** What the map's controls can ask of its camera. */
export interface CameraApi {
  cam: () => Cam;
  view: () => Size;
  /** Moves at once; `stretch` lets a drag pull past the edge. */
  jump: (next: Cam, stretch?: boolean) => void;
  glide: (vx: number, vy: number) => void;
  settle: () => void;
  flyTo: (wx: number, wy: number, k?: number) => void;
  zoomBy: (factor: number, px?: number, py?: number) => void;
  reset: () => void;
  stop: () => void;
  /** Pixels hidden by a panel along the bottom edge; flights aim at the middle of what is left. */
  setInset: (px: number) => void;
}

/** Widest view: the whole world on wide screens, never so small on phones that names cannot fit. */
export const zoomLimits = (view: Size, world: Size) => {
  const fit = Math.min(view.w / world.w, view.h / world.h);
  const cover = Math.max(view.w / world.w, view.h / world.h);
  const min = Math.max(fit, cover * 0.62);
  return { min, max: Math.max(cover * (world.depth ?? 3.2), min * 4), cover };
};

/**
 * The first view: the whole world on wide screens, a filled frame on squarish ones, and on
 * portrait phones a little closer, so the first realm can sit above the card at the bottom.
 */
export const openingZoom = (view: Size, world: Size) => {
  const { min, cover } = zoomLimits(view, world);
  const aspect = view.w / view.h;
  return aspect >= 1.25 ? min : aspect >= 0.9 ? cover : cover * 1.35;
};

const axisBounds = (span: number, view: number) => (span <= view ? [(view - span) / 2, (view - span) / 2] : [view - span, 0]);

/** Keeps the world covering the frame, or centred when it is smaller than the frame. */
export const clampCam = (cam: Cam, view: Size, world: Size): Cam => {
  const { min, max } = zoomLimits(view, world);
  const k = clamp(cam.k, min, max);
  const [x0, x1] = axisBounds(world.w * k, view.w);
  const [y0, y1] = axisBounds(world.h * k, view.h);
  return { k, x: clamp(cam.x, x0, x1), y: clamp(cam.y, y0, y1) };
};

/** Lets a drag run a little past the edge with resistance, like pulling on a rubber band. */
export const stretchCam = (cam: Cam, view: Size, world: Size): Cam => {
  const hard = clampCam(cam, view, world);
  const give = (raw: number, held: number) => held + (raw - held) * 0.32;
  return { k: hard.k, x: give(cam.x, hard.x), y: give(cam.y, hard.y) };
};

/** Zooms to `k` while keeping the screen point (px, py) over the same spot of the world. */
export const zoomAround = (cam: Cam, k: number, px: number, py: number): Cam => ({
  k,
  x: px - ((px - cam.x) * k) / cam.k,
  y: py - ((py - cam.y) * k) / cam.k,
});

/** A camera that puts world point (wx, wy) in the middle of the frame. */
export const centreOn = (wx: number, wy: number, k: number, view: Size): Cam => ({
  k,
  x: view.w / 2 - wx * k,
  y: view.h / 2 - wy * k,
});

/** The world point under the middle of the frame. */
const midpoint = (cam: Cam, view: Size) => ({ x: (view.w / 2 - cam.x) / cam.k, y: (view.h / 2 - cam.y) / cam.k });

/** In-between camera of a flight; zoom eases in log space so zooming in and out feel alike. */
export const lerpCam = (a: Cam, b: Cam, t: number, view: Size): Cam => {
  const k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * t);
  const [ma, mb] = [midpoint(a, view), midpoint(b, view)];
  return centreOn(ma.x + (mb.x - ma.x) * t, ma.y + (mb.y - ma.y) * t, k, view);
};

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
