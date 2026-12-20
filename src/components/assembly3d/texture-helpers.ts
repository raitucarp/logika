import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import type { SurfaceTextureSet } from "./types";

type PlanarAxis = "y" | "z";

/** Below this a side counts as flat, so the division stays finite. */
const MIN_SPAN = 0.0001;

function normalizePlanarTextureCoordinates(geometry: THREE.BufferGeometry, verticalAxis: PlanarAxis) {
  geometry.computeBoundingBox();
  const {
    attributes: { position },
    boundingBox,
  } = geometry;
  if (!boundingBox) return;
  const { min, max } = boundingBox;
  const minVertical = min[verticalAxis];
  const spanX = Math.max(MIN_SPAN, max.x - min.x);
  const spanVertical = Math.max(MIN_SPAN, max[verticalAxis] - minVertical);
  const whenY = () => (vertexIndex: number) => position.getY(vertexIndex);
  const whenZ = () => (vertexIndex: number) => position.getZ(vertexIndex);
  const verticalOf = match(verticalAxis).with("y", whenY).with("z", whenZ).exhaustive();
  const createTextureCoordinatesCoordinate = (vertexIndex: number) => {
    const horizontalRatio = (position.getX(vertexIndex) - min.x) / spanX;
    const verticalRatio = (verticalOf(vertexIndex) - minVertical) / spanVertical;
    return [horizontalRatio, verticalRatio];
  };
  const textureCoordinatesCoordinates = flatMap(times(position.count), createTextureCoordinatesCoordinate);
  geometry.setAttribute("uv", new THREE.BufferAttribute(Float32Array.from(textureCoordinatesCoordinates), 2));
}

export const normalizePlanarXZUVersus = (geometry: THREE.BufferGeometry) =>
  normalizePlanarTextureCoordinates(geometry, "z");

export const normalizePetalTextureCoordinates = (geometry: THREE.BufferGeometry) =>
  normalizePlanarTextureCoordinates(geometry, "y");

function createSquareCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("A 2D canvas context is needed to paint textures.");
  return { canvas, context };
}

/** Three blank squares to paint at once: the colour map, the relief and the roughness. */
export function createCanvasTriple(size: number) {
  const { canvas: colorCanvas, context: colorContext } = createSquareCanvas(size);
  const { canvas: bumpCanvas, context: bumpContext } = createSquareCanvas(size);
  const { canvas: roughnessCanvas, context: roughnessContext } = createSquareCanvas(size);
  return { colorCanvas, bumpCanvas, roughnessCanvas, colorContext, bumpContext, roughnessContext };
}

export function finalizeSurface(
  colorCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  roughnessCanvas: HTMLCanvasElement,
  repeatX?: number,
  repeatY = repeatX
): SurfaceTextureSet {
  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughnessCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== undefined) {
    const repeatTexture = (texture: THREE.CanvasTexture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY ?? repeatX);
    };
    forEach([map, bumpMap, roughnessMap], repeatTexture);
  }
  return { map, bumpMap, roughnessMap };
}
