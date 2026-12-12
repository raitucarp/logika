import * as THREE from "three";

export function normalizePlanarXZUVs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const sizeX = Math.max(0.0001, bb.max.x - bb.min.x);
  const sizeZ = Math.max(0.0001, bb.max.z - bb.min.z);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bb.min.x) / sizeX;
    uv[i * 2 + 1] = (pos.getZ(i) - bb.min.z) / sizeZ;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export function normalizePetalUVs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const sizeX = Math.max(0.0001, bb.max.x - bb.min.x);
  const sizeY = Math.max(0.0001, bb.max.y - bb.min.y);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bb.min.x) / sizeX;
    uv[i * 2 + 1] = (pos.getY(i) - bb.min.y) / sizeY;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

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
    [map, bumpMap, roughnessMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, ry);
    });
  }
  return { map, bumpMap, roughnessMap };
}
