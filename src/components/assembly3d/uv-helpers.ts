import * as THREE from "three";
import { flatMap, forEach, times } from "lodash-es";
import { match } from "ts-pattern";

type PlanarAxis = "y" | "z";

function normalizePlanarUVs(geo: THREE.BufferGeometry, vAxis: PlanarAxis) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const sizeX = Math.max(0.0001, bb.max.x - bb.min.x);
  const sizeV = Math.max(0.0001, bb.max[vAxis] - bb.min[vAxis]);
  const pos = geo.attributes.position;
  const getV = match(vAxis)
    .with("y", () => (i: number) => pos.getY(i))
    .with("z", () => (i: number) => pos.getZ(i))
    .exhaustive();
  const uv = Float32Array.from(
    flatMap(times(pos.count), (i) => [(pos.getX(i) - bb.min.x) / sizeX, (getV(i) - bb.min[vAxis]) / sizeV])
  );
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export const normalizePlanarXZUVs = (geo: THREE.BufferGeometry) => normalizePlanarUVs(geo, "z");

export const normalizePetalUVs = (geo: THREE.BufferGeometry) => normalizePlanarUVs(geo, "y");

export function createCanvasTriple(size: number) {
  const cMap = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cMap.width = cBump.width = cRough.width = size;
  cMap.height = cBump.height = cRough.height = size;
  return {
    cMap,
    cBump,
    cRough,
    ctxM: cMap.getContext("2d")!,
    ctxB: cBump.getContext("2d")!,
    ctxR: cRough.getContext("2d")!,
  };
}

export function finalizePBR(
  cMap: HTMLCanvasElement,
  cBump: HTMLCanvasElement,
  cRough: HTMLCanvasElement,
  repeatX?: number,
  repeatY?: number
) {
  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  map.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== undefined) {
    const ry = repeatY ?? repeatX;
    forEach([map, bumpMap, roughnessMap], (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, ry);
    });
  }
  return { map, bumpMap, roughnessMap };
}
