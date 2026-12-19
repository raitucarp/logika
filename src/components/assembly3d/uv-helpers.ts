import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import type { PBRTextureSet } from "./types";

type PlanarAxis = "y" | "z";

/** Below this a side counts as flat, so the division stays finite. */
const MIN_SPAN = 0.0001;

function normalizePlanarUVs(geometry: THREE.BufferGeometry, verticalAxis: PlanarAxis) {
  geometry.computeBoundingBox();
  const { attributes: { position }, boundingBox } = geometry;
  if (!boundingBox) return;
  const { min, max } = boundingBox;
  const minVertical = min[verticalAxis];
  const spanX = Math.max(MIN_SPAN, max.x - min.x);
  const spanVertical = Math.max(MIN_SPAN, max[verticalAxis] - minVertical);
  const verticalOf = match(verticalAxis)
    .with("y", () => (vertexIndex: number) => position.getY(vertexIndex))
    .with("z", () => (vertexIndex: number) => position.getZ(vertexIndex))
    .exhaustive();
  const uvCoordinates = flatMap(times(position.count), (vertexIndex) => {
    const u = (position.getX(vertexIndex) - min.x) / spanX;
    const v = (verticalOf(vertexIndex) - minVertical) / spanVertical;
    return [u, v];
  });
  geometry.setAttribute("uv", new THREE.BufferAttribute(Float32Array.from(uvCoordinates), 2));
}

export const normalizePlanarXZUVs = (geometry: THREE.BufferGeometry) => normalizePlanarUVs(geometry, "z");

export const normalizePetalUVs = (geometry: THREE.BufferGeometry) => normalizePlanarUVs(geometry, "y");

function createSquareCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("A 2D canvas context is needed to paint textures.");
  return { canvas, context };
}

/** Three blank squares to paint at once: the colour map, the relief and the roughness. */
export function createCanvasTriple(size: number) {
  const { canvas: cMap, context: ctxM } = createSquareCanvas(size);
  const { canvas: cBump, context: ctxB } = createSquareCanvas(size);
  const { canvas: cRough, context: ctxR } = createSquareCanvas(size);
  return { cMap, cBump, cRough, ctxM, ctxB, ctxR };
}

export function finalizePBR(
  cMap: HTMLCanvasElement,
  cBump: HTMLCanvasElement,
  cRough: HTMLCanvasElement,
  repeatX?: number,
  repeatY = repeatX
): PBRTextureSet {
  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== undefined) {
    forEach([map, bumpMap, roughnessMap], (texture) => {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY ?? repeatX);
    });
  }
  return { map, bumpMap, roughnessMap };
}
