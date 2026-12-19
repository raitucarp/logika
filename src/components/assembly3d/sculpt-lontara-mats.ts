import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";

/** Materials of the Lontara ledger diorama: the teak/rattan bundle plus leaf, paper, threads and rims. */
export interface LontaraMats extends BadgeMats {
  readonly leaf: THREE.MeshStandardMaterial;
  readonly signs: THREE.MeshStandardMaterial[];
  readonly slips: THREE.MeshStandardMaterial[];
  readonly forthThread: THREE.MeshStandardMaterial;
  readonly backThread: THREE.MeshStandardMaterial;
  readonly fallbackThread: THREE.MeshStandardMaterial;
  readonly emptyRim: THREE.MeshStandardMaterial;
  readonly clashRim: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly sail: THREE.MeshStandardMaterial;
}

const canvasTexture = (draw: (ctx: CanvasRenderingContext2D) => void, w = 128, h = 64) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

/** A dried lontar leaf: straw yellow with fine lengthwise veins. */
function leafGround(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#d9b56a";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(120,84,30,0.35)";
  ctx.lineWidth = 1;
  forEach(range(4, h, 6), (y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + ((y * 7) % 3) - 1);
    ctx.stroke();
  });
}

/**
 * A sign carved on a leaf tile: an angular stroke grown from the rhombus ("sulapa eppa") that the
 * Lontara letters are drawn from; `seed` turns and stretches it so neighbouring signs differ.
 */
function glyph(ctx: CanvasRenderingContext2D, seed: number) {
  const s = 14 + (seed % 3) * 3;
  const pts: [number, number][] = [[64 - s, 34], [64, 34 - s], [64 + s, 34], [64, 34 + s * 0.6]];
  ctx.strokeStyle = "#4a2e14";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  forEach(pts, ([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (seed % 2 === 0) ctx.lineTo(64 + s * 1.6, 34 - s * 0.6);
  ctx.stroke();
  ctx.fillStyle = "#4a2e14";
  ctx.beginPath();
  ctx.arc(64 + (seed % 2 === 0 ? -s * 1.2 : s * 1.3), 34 - s * 0.9, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** A slip of rice paper with two lines of ink, like a Latin spelling seen from afar. */
function slip(ctx: CanvasRenderingContext2D, seed: number) {
  ctx.fillStyle = "#f4ecd8";
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#1f1a14";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  forEach([24, 42], (y, i) => {
    ctx.beginPath();
    ctx.moveTo(26, y);
    ctx.lineTo(56 + ((seed + i) % 3) * 16, y);
    ctx.stroke();
  });
}

const textured = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
const thread = (color: number, emissive: number) =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.35, roughness: 0.5 });

export const createLontaraMats = (pbr: SharedPBRPack): LontaraMats => ({
  ...createBadgeMats(pbr),
  leaf: textured(canvasTexture((ctx) => leafGround(ctx, 256, 64), 256, 64)),
  signs: map(range(5), (i) => textured(canvasTexture((ctx) => { leafGround(ctx, 128, 64); glyph(ctx, i); }))),
  slips: map(range(5), (i) => textured(canvasTexture((ctx) => slip(ctx, i)))),
  forthThread: thread(0x8a2a1c, 0x3a0c06),
  backThread: thread(0x2a4f8f, 0x0c1a3a),
  fallbackThread: thread(0xe6be5c, 0x6b4a10),
  emptyRim: new THREE.MeshStandardMaterial({ color: 0xe6be5c, emissive: 0x8a5a10, emissiveIntensity: 0.6, roughness: 0.4 }),
  clashRim: new THREE.MeshStandardMaterial({ color: 0xd9412f, emissive: 0x6a120c, emissiveIntensity: 0.5, roughness: 0.4 }),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xc9a868, roughness: 0.85 }),
  sail: new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.9, side: THREE.DoubleSide }),
});
