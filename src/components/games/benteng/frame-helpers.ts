import * as THREE from "three";
import { flatMap, map, max, range } from "lodash-es";
import type { Specification, WaveSpecification } from "./types";

/**
 * Screen geometry of the true-isometric camera and the framing. Screen units:
 * x to the right, y up, one world unit per unit. Every canvas frames only the
 * playable island (path from the shore on, pads, their signs) and the shop
 * (the pier, or the cards under the island on portrait canvases), between the
 * HUD band at the top and the overlay buttons at the bottom.
 */
export const SQUARE_ROOT_OF_TWO = Math.SQRT2;

/** The stage widens portrait views by this factor over the aspect. */
export const WIDEN = 1.25;

/** Below this canvas width the HUD title and chips wrap to two rows each. */
export const NARROW = 500;

/** Every vertex of a mesh in world space (exact even for turned meshes, unlike a world bounding box). */
export const vertices = (mesh: THREE.Mesh) => {
  const position = mesh.geometry.getAttribute("position");
  const toWorldVertex = (index: number) =>
    new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld);
  return map(range(position.count), toWorldVertex);
};

export const updateMatrixWorldForScreenBox = (root: THREE.Object3D) => root.updateMatrixWorld(true);

/** A wanderer's label: centre height and world height (see `makeUnitModel`). */
export const UNIT_TOP = 0.86;

export const UNIT_HEIGHT = 0.4;

/** Glyph width in em and the padding of a text sprite (see `makeTextSprite`); a stream shows 6 beads and "…". */
const glyphWidth = 0.62;

const TEXT_PADDING = 0.9;

const STREAM_CHARACTERS = 7;

const measureWaveLabels = (wave: WaveSpecification) => {
  const measureUnitLabel = (unit: string) => (wave.kind === "stream" ? STREAM_CHARACTERS : [...unit].length);
  return map(wave.units, measureUnitLabel);
};

/** Half the screen width of the level's longest wanderer label at text multiplier `k`. */
export const labelHalfWidth = ({ waves }: Specification, textScale: number) => {
  const characters = max(flatMap(waves, measureWaveLabels)) ?? 1;
  return (UNIT_HEIGHT * textScale * (characters * glyphWidth + TEXT_PADDING)) / 1.5 / 2;
};
