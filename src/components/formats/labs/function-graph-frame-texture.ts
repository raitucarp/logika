import * as THREE from "three";
import { forEach, range } from "lodash-es";

/** Size of one cell of the cloth and the hem round the grid (scene units). */
export const CELL = 0.52;

export const HEM = 0.22;

/** Mori cloth: cream cotton with faint pencil lines along every column and row, and a parang hem. */
export function moriTexture(columns: number, rows: number) {
  const pixels = 64;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((columns * CELL + HEM * 2) * pixels * 2);
  canvas.height = Math.round((rows * CELL + HEM * 2) * pixels * 2);
  const context = canvas.getContext("2d");
  if (context) {
    const unit = pixels * 2;
    context.fillStyle = "#f3e7cc";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(120,90,50,0.35)";
    context.lineWidth = 2;
    const drawColumnLine = (index: number) => {
      const x = (HEM + index * CELL) * unit;
      context.beginPath();
      context.moveTo(x, HEM * unit);
      context.lineTo(x, canvas.height - HEM * unit);
      context.stroke();
    };
    forEach(range(columns + 1), drawColumnLine);
    const drawRowLine = (row: number) => {
      const y = (HEM + row * CELL) * unit;
      context.beginPath();
      context.moveTo(HEM * unit, y);
      context.lineTo(canvas.width - HEM * unit, y);
      context.stroke();
    };
    forEach(range(rows + 1), drawRowLine);
    context.strokeStyle = "rgba(122,74,42,0.55)";
    context.lineWidth = 5;
    const drawParangStripes = (x: number) => {
      const drawParangStripe = (y: number) => {
        context.beginPath();
        context.moveTo(x, y + 22);
        context.lineTo(x + 18, y);
        context.stroke();
      };
      forEach([8, canvas.height - 30], drawParangStripe);
    };
    forEach(range(0, canvas.width, 26), drawParangStripes);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
