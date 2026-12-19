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
  readonly base: string;
  /** Second tone, laid in a checkerboard so tiles can be counted (floor). */
  readonly alt?: string;
  readonly line: string;
  /** Draw the carved sun motif (panels). */
  readonly carve?: string;
  readonly hasPairs?: boolean;
  /** Colour of the tile left over by the pairing. */
  readonly odd?: string;
}

function drawSun(context: CanvasRenderingContext2D, color: string) {
  context.save();
  context.globalAlpha = 0.28;
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = PX * 0.02;
  context.beginPath();
  context.arc(PX / 2, PX / 2, PX * 0.16, 0, Math.PI * 2);
  context.stroke();
  range(12).forEach((index) => {
    const angle = (index / 12) * Math.PI * 2;
    context.beginPath();
    context.moveTo(PX / 2 + Math.cos(angle - 0.12) * PX * 0.2, PX / 2 + Math.sin(angle - 0.12) * PX * 0.2);
    context.lineTo(PX / 2 + Math.cos(angle) * PX * 0.34, PX / 2 + Math.sin(angle) * PX * 0.34);
    context.lineTo(PX / 2 + Math.cos(angle + 0.12) * PX * 0.2, PX / 2 + Math.sin(angle + 0.12) * PX * 0.2);
    context.fill();
  });
  context.restore();
}

/** Domino outlines: rows paired across, the odd last column paired downwards. */
function drawPairs(context: CanvasRenderingContext2D, side: number, look: TileLook) {
  const { line, odd } = look;
  const t = PX / side;
  const pad = Math.max(3, t * 0.12);
  const domino = (x: number, y: number, width: number, height: number) => {
    context.beginPath();
    context.roundRect(x * t + pad, y * t + pad, width * t - 2 * pad, height * t - 2 * pad, t * 0.2);
    context.stroke();
  };
  context.strokeStyle = line;
  context.lineWidth = Math.max(3, t * 0.08);
  const across = side - (side % 2);
  range(side).forEach((y) => range(0, across, 2).forEach((x) => domino(x, y, 2, 1)));
  if (side % 2 === 0) return;
  range(0, side - 1, 2).forEach((y) => domino(side - 1, y, 1, 2));
  context.fillStyle = odd ?? "#b83b2a";
  context.fillRect((side - 1) * t + pad, (side - 1) * t + pad, t - 2 * pad, t - 2 * pad);
}

function drawChecker(context: CanvasRenderingContext2D, side: number, color: string) {
  const t = PX / side;
  context.fillStyle = color;
  range(side).forEach((y) => range(y % 2, side, 2).forEach((x) => context.fillRect(x * t, y * t, t, t)));
}

function drawGrid(context: CanvasRenderingContext2D, side: number, look: TileLook) {
  const t = PX / side;
  context.strokeStyle = look.line;
  context.lineWidth = Math.max(2, Math.min(10, t * 0.04));
  range(side + 1).forEach((index) => {
    context.beginPath();
    context.moveTo(index * t, 0);
    context.lineTo(index * t, PX);
    context.moveTo(0, index * t);
    context.lineTo(PX, index * t);
    context.stroke();
  });
}

export function createTextures() {
  const cache = new Map<string, THREE.CanvasTexture>();
  const get = (side: number, look: TileLook) => {
    const { alt, line, carve, hasPairs } = look;
    const key = `${side}|${look.base}|${alt ?? ""}|${line}|${carve ?? ""}|${hasPairs ? 1 : 0}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const canvas = document.createElement("canvas");
    canvas.width = PX;
    canvas.height = PX;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = look.base;
      context.fillRect(0, 0, PX, PX);
      if (alt && !hasPairs) drawChecker(context, side, alt);
      if (carve) drawSun(context, carve);
      if (hasPairs) drawPairs(context, side, look);
      else drawGrid(context, side, look);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    cache.set(key, texture);
    return texture;
  };
  const dispose = () => {
    cache.forEach((texture) => texture.dispose());
    cache.clear();
  };
  return { get, dispose };
}

export type Textures = ReturnType<typeof createTextures>;
