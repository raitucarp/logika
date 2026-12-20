import * as THREE from "three";
import { forEach, range } from "lodash-es";

/** The four thread colours of Gayo kerawang embroidery on a black ground. */
export const KERAWANG = {
  ground: "#16120f",
  red: "#c8352b",
  yellow: "#e6be5c",
  green: "#2f8f5b",
  white: "#f3ead8",
};

const BANDS = [KERAWANG.red, KERAWANG.yellow, KERAWANG.green, KERAWANG.white];

/** A stepped zigzag band (the "puter tali" twisted-rope border) across the canvas at height y. */
function zigzag(context: CanvasRenderingContext2D, y: number, width: number, color: string) {
  context.strokeStyle = color;
  context.lineWidth = 5;
  context.beginPath();
  const traceZigzagPoint = (x: number, index: number) => {
    const zigzagY = y + (index % 2 === 0 ? -6 : 6);
    if (index === 0) context.moveTo(x, zigzagY);
    else context.lineTo(x, zigzagY);
  };
  forEach(range(0, width + 16, 16), traceZigzagPoint);
  context.stroke();
}

/** Cloud spirals in the middle field (the "emun beriring" drifting-cloud motif). */
function clouds(context: CanvasRenderingContext2D, width: number, mid: number) {
  const paintCloudSpiral = (x: number, index: number) => {
    context.strokeStyle = BANDS[index % BANDS.length];
    context.lineWidth = 4;
    context.beginPath();
    context.arc(x, mid, 14, Math.PI * 0.2, Math.PI * 1.9);
    context.stroke();
    context.beginPath();
    context.arc(x + 6, mid - 2, 6, Math.PI, Math.PI * 2.6);
    context.stroke();
  };
  forEach(range(32, width, 64), paintCloudSpiral);
}

/**
 * A kerawang-woven mat: black ground, coloured border bands with zigzags, and cloud spirals.
 * `seed` rotates the band colours so neighbouring mats differ.
 */
export function kerawangTexture(seed = 0): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = KERAWANG.ground;
    context.fillRect(0, 0, 256, 128);
    const paintBorderBand = (y: number, index: number) => {
      context.fillStyle = BANDS[(index + seed) % BANDS.length];
      context.fillRect(0, y - 4, 256, 8);
    };
    forEach([6, 118], paintBorderBand);
    zigzag(context, 24, 256, BANDS[(seed + 1) % BANDS.length]);
    zigzag(context, 104, 256, BANDS[(seed + 3) % BANDS.length]);
    clouds(context, 256, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A matte cloth material wearing the kerawang pattern. */
export const kerawangMaterial = (seed = 0) =>
  new THREE.MeshStandardMaterial({ map: kerawangTexture(seed), roughness: 0.85 });
