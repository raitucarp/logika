import * as THREE from "three";
import { P, match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import { at, WIDE } from "./layout";
import { constant } from "lodash-es";

/**
 * Camera framing: every station, token, tile and sign must fit the canvas
 * (scenery such as pillars, trees, the gate and the floor's far tips may be
 * cropped, so the playing band is framed large) between the HUD chips at the
 * top (16% on wide canvases; about 108 px on phones, where they wrap, and
 * 84 px on tablets) and the two buttons at the bottom (about 52 px). The
 * framer fits whichever of width or height is tighter. On portrait tablets
 * it stops zooming once the finest text reaches FINE_PX.
 */

const HUD_SHARE = 0.16;
const PHONE_TOP_PIXELS = 108;
const TABLET_TOP_PIXELS = 84;
const PHONE_WIDTH = 500;
const BOTTOM_PIXELS = 52;
const FINE_PIXELS = 25;
const MARGIN = 0.2;
const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);

const toScreen = ({ x, z, y }: THREE.Vector3) => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

export interface Bounds {
  screenX0: number;
  screenX1: number;
  screenY0: number;
  screenY1: number;
}

const grow = (bounds: Bounds, screenX: number, screenY: number) =>
  Object.assign(bounds, {
    screenX0: Math.min(bounds.screenX0, screenX),
    screenX1: Math.max(bounds.screenX1, screenX),
    screenY0: Math.min(bounds.screenY0, screenY),
    screenY1: Math.max(bounds.screenY1, screenY),
  });

const updateWorldMatrixForScreenBounds = (root: THREE.Object3D) => root.updateWorldMatrix(true, true);

/** Screen-space bounds of every mesh and sprite under `roots`, plus a few extra world points. */
export function screenBounds(roots: THREE.Object3D[], extra: THREE.Vector3[]): Bounds {
  const bounds: Bounds = { screenX0: Infinity, screenX1: -Infinity, screenY0: Infinity, screenY1: -Infinity };
  const box = new THREE.Box3();
  const corner = new THREE.Vector3();
  roots.forEach(updateWorldMatrixForScreenBounds);
  const visit = (node: THREE.Object3D) => {
    const whenSprite = (sprite: THREE.Sprite) => {
      const { scale } = sprite;
      const spriteCenter = toScreen(sprite.getWorldPosition(corner));
      grow(bounds, spriteCenter.screenX - scale.x / 2, spriteCenter.screenY - scale.y / 2);
      grow(bounds, spriteCenter.screenX + scale.x / 2, spriteCenter.screenY + scale.y / 2);
    };
    const whenMesh = (mesh: THREE.Mesh) => {
      const { geometry, matrixWorld } = mesh;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      box.copy(geometry.boundingBox ?? box.makeEmpty()).applyMatrix4(matrixWorld);
      const growByBoxCorner = (index: number) => {
        corner.set(
          index & 1 ? box.max.x : box.min.x,
          index & 2 ? box.max.y : box.min.y,
          index & 4 ? box.max.z : box.min.z
        );
        const screenCorner = toScreen(corner);
        grow(bounds, screenCorner.screenX, screenCorner.screenY);
      };
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(growByBoxCorner);
    };
    return match(node)
      .with(P.instanceOf(THREE.Sprite), whenSprite)
      .with(P.instanceOf(THREE.Mesh), whenMesh)
      .otherwise(constant(undefined));
  };
  const visitRoot = (root: THREE.Object3D) => root.traverse(visit);
  roots.forEach(visitRoot);
  const growByPoint = (point: THREE.Vector3) => {
    const screenPoint = toScreen(point);
    grow(bounds, screenPoint.screenX, screenPoint.screenY);
  };
  extra.forEach(growByPoint);
  return bounds;
}

/** Room for the order board on the gate (whatever its text) and for both scribe corners. */
export const FRAME_ROOM = [
  at(WIDE.board.x + WIDE.board.z, -4.4, WIDE.board.y + 0.2),
  at(WIDE.board.x + WIDE.board.z, 4.4, WIDE.board.y - 0.2),
  at(5.4, -8.5, 0),
  at(5.4, 8.5, 0),
];

const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** Free band (shares of the height) left between the HUD and the buttons. */
const bands = (width: number, height: number, isPortrait: boolean) => ({
  top: isPortrait ? Math.min(0.3, (width < PHONE_WIDTH ? PHONE_TOP_PIXELS : TABLET_TOP_PIXELS) / height) : HUD_SHARE,
  bottom: Math.min(0.2, BOTTOM_PIXELS / height),
});

type BoundsForFunction = (isPortrait: boolean) => Bounds;

type FinestFunction = () => number;

/**
 * Keeps the stage framed; call `fit()` every frame (it only acts when the canvas size changes).
 * `boundsFor` lays the scene out for a wide or a portrait canvas and returns what must stay in view;
 * `finest` is the world height of the smallest text in that layout.
 */
export function createFramer(stage: IsometricStage, boundsFor: BoundsForFunction, finest: FinestFunction) {
  const { canvas, setView } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = Math.max(1, canvas.clientHeight);
    if (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1) return;
    Object.assign(seen, { width, height });
    const aspect = width / height;
    const isPortrait = aspect < 1.1;
    const bounds = boundsFor(isPortrait);
    const { top, bottom } = bands(width, height, isPortrait);
    const halfWidth = (bounds.screenX1 - bounds.screenX0) / 2 + MARGIN;
    const fitted = Math.max(
      (bounds.screenY1 - bounds.screenY0 + 2 * MARGIN) / (1 - top - bottom) / 2,
      halfWidth / aspect
    );
    // Half the visible height; portrait tablets are not zoomed past FINE_PX for the finest text.
    const view = isPortrait ? Math.max(fitted, (height * finest()) / (2 * FINE_PIXELS)) : fitted;
    const center = groundAt(
      (bounds.screenX0 + bounds.screenX1) / 2,
      (bounds.screenY0 + bounds.screenY1) / 2 + view * (top - bottom)
    );
    // The stage shows `half × 1.25 / aspect` above and below the centre on portrait canvases.
    setView(center, isPortrait ? (view * aspect) / 1.25 : view);
  };
  return { fit };
}
