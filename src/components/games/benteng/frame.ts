import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { TileCoordinate } from "../engine/types";
import type { PathGeometry } from "./path";
import type { Specification } from "./types";
import {
  labelHalfWidth,
  NARROW,
  SQUARE_ROOT_OF_TWO,
  UNIT_HEIGHT,
  UNIT_TOP,
  updateMatrixWorldForScreenBox,
  vertices,
  WIDEN,
} from "./frame-helpers";
import { boxOf, ScreenBox, unionBox } from "./frame-boxes";
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
export const PORTRAIT_ASPECT = 1.1;
const MARGIN = 0.25;

export interface Bands {
  readonly top: number;
  readonly bottom: number;
}

/** CSS px kept free for the HUD (top) and the "Peta babak" / "Ulangi babak" buttons (bottom). */
export const bandsFor = (width: number, height: number): Bands => {
  if (width / height >= PORTRAIT_ASPECT) return { top: 0.16 * height, bottom: 52 };
  return width < NARROW ? { top: 0.22 * height, bottom: 0.11 * height } : { top: 92, bottom: 56 };
};

export const toScreen = ({ x, z, y }: THREE.Vector3) => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (screenX: number, screenY: number, y: number) =>
  new THREE.Vector3(
    (SQUARE_ROOT_OF_TWO * screenX + 2 * y - SQUARE_ROOT_OF_SIX * screenY) / 2,
    y,
    (2 * y - SQUARE_ROOT_OF_SIX * screenY - SQUARE_ROOT_OF_TWO * screenX) / 2
  );

/** Screen rise of a world height (a sprite of screen height h is h / LIFT world units tall). */
export const LIFT = 2 / SQUARE_ROOT_OF_SIX;

/** Screen box of the visible meshes and sprites under `roots`. */
export function screenBox(roots: THREE.Object3D[]): ScreenBox {
  roots.forEach(updateMatrixWorldForScreenBox);
  const shown = (node: THREE.Object3D): THREE.Object3D[] =>
    node.visible ? [node, ...flatMap(node.children, shown)] : [];
  const pointsOf = (node: THREE.Object3D) => {
    if (node instanceof THREE.Sprite) {
      const center = toScreen(node.getWorldPosition(new THREE.Vector3()));
      const point = node.getWorldScale(new THREE.Vector3());
      return [
        { screenX: center.screenX - point.x / 2, screenY: center.screenY - point.y / 2 },
        { screenX: center.screenX + point.x / 2, screenY: center.screenY + point.y / 2 },
      ];
    }
    return node instanceof THREE.Mesh ? map(vertices(node), toScreen) : [];
  };
  return boxOf(flatMap(flatMap(roots, shown), pointsOf));
}
/** The path's run through the open sea from the cave is cropped up to here; wanderers there show no label yet. */
export const SEA_EDGE = -1;

const createPad = ([x, z]: [number, number]) => ({ x, z });

/**
 * Where the playable island shows: every path tile (with a wanderer's label
 * above it) and every pad with its sign (`signs`, screen boxes), for text
 * multiplier `k`. Palms, the board's rim and the open sea may be cropped.
 */
export function islandBox(
  specification: Specification,
  path: PathGeometry,
  textScale: number,
  signs: ScreenBox[]
): ScreenBox {
  const at = (x: number, y: number, z: number) => toScreen(new THREE.Vector3(x, y, z));
  const half = labelHalfWidth(specification, textScale);
  const labelAt = (x: number, z: number) => {
    const center = at(x, UNIT_TOP + (UNIT_HEIGHT / 2) * (textScale - 1), z);
    return [
      { screenX: center.screenX - half, screenY: center.screenY + (UNIT_HEIGHT * textScale) / 2 },
      { screenX: center.screenX + half, screenY: center.screenY + (UNIT_HEIGHT * textScale) / 2 },
    ];
  };
  const foot = (x: number, z: number) => {
    const projectFootSide = (offsetX: number) => {
      const projectFootCorner = (offsetZ: number) => at(x + offsetX, 0, z + offsetZ);
      return map([-0.45, 0.45], projectFootCorner);
    };
    return flatMap([-0.45, 0.45], projectFootSide);
  };
  const isXAboveSeaEdge = ({ x }: TileCoordinate) => x >= SEA_EDGE;
  const tiles = path.tiles.filter(isXAboveSeaEdge);
  const pads = map(specification.pads, createPad);
  const projectTileFoot = ({ x, z }: TileCoordinate) => foot(x, z);
  const labelAtTile = ({ x, z }: TileCoordinate) => labelAt(x, z);
  const ground = boxOf([...flatMap([...tiles, ...pads], projectTileFoot), ...flatMap(tiles, labelAtTile)]);
  return unionBox([ground, ...signs]);
}

/**
 * Camera target and the half height for `stage.setView` that frame `box`
 * between the bands of a `w` × `h` canvas; `perUnit` is the CSS px per world unit.
 */
export function viewFor(
  box: ScreenBox,
  width: number,
  height: number
): { center: TileCoordinate; half: number; perUnit: number } {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const bands = bandsFor(width, height);
  const usable = height - bands.top - bands.bottom;
  const perUnit = Math.min(width / (screenX1 - screenX0 + 2 * MARGIN), usable / (screenY1 - screenY0 + 2 * MARGIN));
  const shift = (bands.top + usable / 2 - height / 2) / perUnit;
  const point = fromScreen((screenX0 + screenX1) / 2, (screenY0 + screenY1) / 2 + shift, 0);
  // The half height the camera must show; the stage widens portrait views by 1.25 / aspect on its own.
  const span = height / (2 * perUnit);
  const aspect = width / height;
  return {
    center: { x: point.x, z: point.z },
    half: aspect < PORTRAIT_ASPECT ? (span * aspect) / WIDEN : span,
    perUnit,
  };
}
