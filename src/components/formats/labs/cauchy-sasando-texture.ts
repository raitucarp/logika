import * as THREE from "three";
import { forEach, range } from "lodash-es";

/** Lontar leaf: pale gold with darker ribs running along its folds (u runs round the fan). */
export function lontarTexture(ribs: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#dcbc72";
    context.fillRect(0, 0, 512, 64);
    const paintRib = (ribIndex: number) => {
      const x = (ribIndex + 0.5) * (512 / ribs);
      context.fillStyle = "#b48a3e";
      context.fillRect(x - 2, 0, 4, 64);
      context.fillStyle = "#ead39a";
      context.fillRect(x + 4, 0, 6, 64);
    };
    forEach(range(ribs), paintRib);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
