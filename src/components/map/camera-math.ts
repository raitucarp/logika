/** Pure camera arithmetic for the world map: screen = world × k + (x, y). */
import { clamp, constant } from "lodash-es";
import { match, P } from "ts-pattern";

export interface Camera {
  x: number;
  y: number;
  scale: number;
}
export interface Size {
  width: number;
  height: number;
  /** How far in a world may be zoomed, in frames covered; 3.2 unless the world says otherwise. */
  depth?: number;
}

/** What the map's controls can ask of its camera. */
export interface CameraApi {
  camera: () => Camera;
  view: () => Size;
  /** Moves at once; `stretch` lets a drag pull past the edge. */
  jump: (next: Camera, stretch?: boolean) => void;
  glide: (valueX: number, valueY: number) => void;
  settle: () => void;
  flyTo: (worldX: number, worldY: number, scale?: number) => void;
  zoomBy: (factor: number, pixels?: number, screenY?: number) => void;
  reset: () => void;
  stop: () => void;
  /** Pixels hidden by a panel along the bottom edge; flights aim at the middle of what is left. */
  setInset: (pixels: number) => void;
}

/** Widest view: the whole world on wide screens, never so small on phones that names cannot fit. */
export const zoomLimits = (view: Size, world: Size) => {
  const fit = Math.min(view.width / world.width, view.height / world.height);
  const cover = Math.max(view.width / world.width, view.height / world.height);
  const min = Math.max(fit, cover * 0.62);
  return { min, max: Math.max(cover * (world.depth ?? 3.2), min * 4), cover };
};

/**
 * The first view: the whole world on wide screens, a filled frame on squarish ones, and on
 * portrait phones a little closer, so the first realm can sit above the card at the bottom.
 */
export const openingZoom = (view: Size, world: Size) => {
  const { min, cover } = zoomLimits(view, world);
  const aspect = view.width / view.height;
  return match(aspect)
    .with(P.number.gte(1.25), constant(min))
    .with(P.number.gte(0.9), constant(cover))
    .otherwise(constant(cover * 1.35));
};

const axisBounds = (span: number, view: number) =>
  span <= view ? [(view - span) / 2, (view - span) / 2] : [view - span, 0];

/** Keeps the world covering the frame, or centred when it is smaller than the frame. */
export const clampCamera = (camera: Camera, view: Size, world: Size): Camera => {
  const { min, max } = zoomLimits(view, world);
  const scale = clamp(camera.scale, min, max);
  const [x0, x1] = axisBounds(world.width * scale, view.width);
  const [y0, y1] = axisBounds(world.height * scale, view.height);
  return { scale, x: clamp(camera.x, x0, x1), y: clamp(camera.y, y0, y1) };
};

/** Lets a drag run a little past the edge with resistance, like pulling on a rubber band. */
export const stretchCamera = (camera: Camera, view: Size, world: Size): Camera => {
  const hard = clampCamera(camera, view, world);
  const give = (raw: number, held: number) => held + (raw - held) * 0.32;
  return { scale: hard.scale, x: give(camera.x, hard.x), y: give(camera.y, hard.y) };
};

/** Zooms to `k` while keeping the screen point (px, py) over the same spot of the world. */
export const zoomAround = (camera: Camera, scale: number, pixels: number, screenY: number): Camera => ({
  scale,
  x: pixels - ((pixels - camera.x) * scale) / camera.scale,
  y: screenY - ((screenY - camera.y) * scale) / camera.scale,
});

/** A camera that puts world point (wx, wy) in the middle of the frame. */
export const centreOn = (worldX: number, worldY: number, scale: number, view: Size): Camera => ({
  scale,
  x: view.width / 2 - worldX * scale,
  y: view.height / 2 - worldY * scale,
});

/** The world point under the middle of the frame. */
const midpoint = (camera: Camera, view: Size) => ({
  x: (view.width / 2 - camera.x) / camera.scale,
  y: (view.height / 2 - camera.y) / camera.scale,
});

/** In-between camera of a flight; zoom eases in log space so zooming in and out feel alike. */
export const interpolateCamera = (firstCamera: Camera, secondCamera: Camera, progress: number, view: Size): Camera => {
  const scale = Math.exp(
    Math.log(firstCamera.scale) + (Math.log(secondCamera.scale) - Math.log(firstCamera.scale)) * progress
  );
  const [firstMiddle, secondMiddle] = [midpoint(firstCamera, view), midpoint(secondCamera, view)];
  return centreOn(
    firstMiddle.x + (secondMiddle.x - firstMiddle.x) * progress,
    firstMiddle.y + (secondMiddle.y - firstMiddle.y) * progress,
    scale,
    view
  );
};

export const easeInOut = (progress: number) =>
  progress < 0.5 ? 4 * progress * progress * progress : 1 - (-2 * progress + 2) ** 3 / 2;
