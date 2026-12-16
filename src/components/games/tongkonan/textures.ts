import * as THREE from "three";
import { range } from "lodash-es";

/**
 * Canvas textures of the yard: a square of `side` × `side` tiles, either
 * plain wood with tile lines (the floor) or a carved panel in the Toraja
 * colours (red ground, black lines, a yellow sun motif, pa' barre allo).
 * With `pairs`, the tiles are drawn as dominoes: two by two along each row,
 * the last column (when the side is odd) two by two downwards, and a single
 * tile left over in the front-right corner when the count is odd.
 * Textures are cached by their look and freed with `dispose`.
 */

const PX = 1024;

export interface TileLook {
  base: string;
  /** Second tone, laid in a checkerboard so tiles can be counted (floor). */
  alt?: string;
  line: string;
  /** Draw the carved sun motif (panels). */
  carve?: string;
  pairs?: boolean;
  /** Colour of the tile left over by the pairing. */
  odd?: string;
}

function drawSun(ctx: CanvasRenderingContext2D, color: string) {
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = PX * 0.02;
  ctx.beginPath();
  ctx.arc(PX / 2, PX / 2, PX * 0.16, 0, Math.PI * 2);
  ctx.stroke();
  range(12).forEach((i) => {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(PX / 2 + Math.cos(a - 0.12) * PX * 0.2, PX / 2 + Math.sin(a - 0.12) * PX * 0.2);
    ctx.lineTo(PX / 2 + Math.cos(a) * PX * 0.34, PX / 2 + Math.sin(a) * PX * 0.34);
    ctx.lineTo(PX / 2 + Math.cos(a + 0.12) * PX * 0.2, PX / 2 + Math.sin(a + 0.12) * PX * 0.2);
    ctx.fill();
  });
  ctx.restore();
}

/** Domino outlines: rows paired across, the odd last column paired downwards. */
function drawPairs(ctx: CanvasRenderingContext2D, side: number, look: TileLook) {
  const t = PX / side;
  const pad = Math.max(3, t * 0.12);
  const domino = (x: number, y: number, w: number, h: number) => {
    ctx.beginPath();
    ctx.roundRect(x * t + pad, y * t + pad, w * t - 2 * pad, h * t - 2 * pad, t * 0.2);
    ctx.stroke();
  };
  ctx.strokeStyle = look.line;
  ctx.lineWidth = Math.max(3, t * 0.08);
  const across = side - (side % 2);
  range(side).forEach((y) => range(0, across, 2).forEach((x) => domino(x, y, 2, 1)));
  if (side % 2 === 0) return;
  range(0, side - 1, 2).forEach((y) => domino(side - 1, y, 1, 2));
  ctx.fillStyle = look.odd ?? "#b83b2a";
  ctx.fillRect((side - 1) * t + pad, (side - 1) * t + pad, t - 2 * pad, t - 2 * pad);
}

function drawChecker(ctx: CanvasRenderingContext2D, side: number, color: string) {
  const t = PX / side;
  ctx.fillStyle = color;
  range(side).forEach((y) => range(y % 2, side, 2).forEach((x) => ctx.fillRect(x * t, y * t, t, t)));
}

function drawGrid(ctx: CanvasRenderingContext2D, side: number, look: TileLook) {
  const t = PX / side;
  ctx.strokeStyle = look.line;
  ctx.lineWidth = Math.max(2, Math.min(10, t * 0.04));
  range(side + 1).forEach((i) => {
    ctx.beginPath();
    ctx.moveTo(i * t, 0);
    ctx.lineTo(i * t, PX);
    ctx.moveTo(0, i * t);
    ctx.lineTo(PX, i * t);
    ctx.stroke();
  });
}

export function createTextures() {
  const cache = new Map<string, THREE.CanvasTexture>();
  const get = (side: number, look: TileLook) => {
    const key = `${side}|${look.base}|${look.alt ?? ""}|${look.line}|${look.carve ?? ""}|${look.pairs ? 1 : 0}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const canvas = document.createElement("canvas");
    canvas.width = PX;
    canvas.height = PX;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = look.base;
      ctx.fillRect(0, 0, PX, PX);
      if (look.alt && !look.pairs) drawChecker(ctx, side, look.alt);
      if (look.carve) drawSun(ctx, look.carve);
      if (look.pairs) drawPairs(ctx, side, look);
      else drawGrid(ctx, side, look);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    cache.set(key, tex);
    return tex;
  };
  const dispose = () => {
    cache.forEach((t) => t.dispose());
    cache.clear();
  };
  return { get, dispose };
}

export type Textures = ReturnType<typeof createTextures>;
