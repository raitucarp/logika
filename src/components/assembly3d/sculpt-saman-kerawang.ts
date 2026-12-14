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
function zigzag(ctx: CanvasRenderingContext2D, y: number, width: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  forEach(range(0, width + 16, 16), (x, i) => {
    const yy = y + (i % 2 === 0 ? -6 : 6);
    if (i === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  });
  ctx.stroke();
}

/** Cloud spirals in the middle field (the "emun beriring" drifting-cloud motif). */
function clouds(ctx: CanvasRenderingContext2D, width: number, mid: number) {
  forEach(range(32, width, 64), (x, i) => {
    ctx.strokeStyle = BANDS[i % BANDS.length];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, mid, 14, Math.PI * 0.2, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 6, mid - 2, 6, Math.PI, Math.PI * 2.6);
    ctx.stroke();
  });
}

/**
 * A kerawang-woven mat: black ground, coloured border bands with zigzags, and cloud spirals.
 * `seed` rotates the band colours so neighbouring mats differ.
 */
export function kerawangTexture(seed = 0): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = KERAWANG.ground;
    ctx.fillRect(0, 0, 256, 128);
    forEach([6, 118], (y, i) => {
      ctx.fillStyle = BANDS[(i + seed) % BANDS.length];
      ctx.fillRect(0, y - 4, 256, 8);
    });
    zigzag(ctx, 24, 256, BANDS[(seed + 1) % BANDS.length]);
    zigzag(ctx, 104, 256, BANDS[(seed + 3) % BANDS.length]);
    clouds(ctx, 256, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A matte cloth material wearing the kerawang pattern. */
export const kerawangMaterial = (seed = 0) =>
  new THREE.MeshStandardMaterial({ map: kerawangTexture(seed), roughness: 0.85 });
