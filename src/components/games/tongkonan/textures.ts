import * as THREE from "three";
import { range } from "lodash-es";
import { drawSun, pixels } from "./textures-helpers";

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

/** Domino outlines: rows paired across, the odd last column paired downwards. */
function drawPairs(context: CanvasRenderingContext2D, side: number, look: TileLook) {
  const { line, odd } = look;
  const tilePixels = pixels / side;
  const pad = Math.max(3, tilePixels * 0.12);
  const domino = (x: number, y: number, width: number, height: number) => {
    context.beginPath();
    context.roundRect(
      x * tilePixels + pad,
      y * tilePixels + pad,
      width * tilePixels - 2 * pad,
      height * tilePixels - 2 * pad,
      tilePixels * 0.2
    );
    context.stroke();
  };
  context.strokeStyle = line;
  context.lineWidth = Math.max(3, tilePixels * 0.08);
  const across = side - (side % 2);
  const drawDominoRow = (y: number) => {
    const drawAcrossDomino = (x: number) => domino(x, y, 2, 1);
    return range(0, across, 2).forEach(drawAcrossDomino);
  };
  range(side).forEach(drawDominoRow);
  if (side % 2 === 0) return;
  const drawDownDomino = (y: number) => domino(side - 1, y, 1, 2);
  range(0, side - 1, 2).forEach(drawDownDomino);
  context.fillStyle = odd ?? "#b83b2a";
  context.fillRect(
    (side - 1) * tilePixels + pad,
    (side - 1) * tilePixels + pad,
    tilePixels - 2 * pad,
    tilePixels - 2 * pad
  );
}

function drawChecker(context: CanvasRenderingContext2D, side: number, color: string) {
  const tilePixels = pixels / side;
  context.fillStyle = color;
  const drawCheckerRow = (y: number) => {
    const drawCheckerTile = (x: number) => context.fillRect(x * tilePixels, y * tilePixels, tilePixels, tilePixels);
    return range(y % 2, side, 2).forEach(drawCheckerTile);
  };
  range(side).forEach(drawCheckerRow);
}

function drawGrid(context: CanvasRenderingContext2D, side: number, look: TileLook) {
  const tilePixels = pixels / side;
  context.strokeStyle = look.line;
  context.lineWidth = Math.max(2, Math.min(10, tilePixels * 0.04));
  const drawGridLines = (index: number) => {
    context.beginPath();
    context.moveTo(index * tilePixels, 0);
    context.lineTo(index * tilePixels, pixels);
    context.moveTo(0, index * tilePixels);
    context.lineTo(pixels, index * tilePixels);
    context.stroke();
  };
  range(side + 1).forEach(drawGridLines);
}

const disposeTexture = (texture: THREE.CanvasTexture) => texture.dispose();

export function createTextures() {
  const cache = new Map<string, THREE.CanvasTexture>();
  const get = (side: number, look: TileLook) => {
    const { alt, line, carve, hasPairs } = look;
    const key = `${side}|${look.base}|${alt ?? ""}|${line}|${carve ?? ""}|${hasPairs ? 1 : 0}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const canvas = document.createElement("canvas");
    canvas.width = pixels;
    canvas.height = pixels;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = look.base;
      context.fillRect(0, 0, pixels, pixels);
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
    cache.forEach(disposeTexture);
    cache.clear();
  };
  return { get, dispose };
}

export type Textures = ReturnType<typeof createTextures>;
