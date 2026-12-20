import * as THREE from "three";
import { GLYPHS } from "./glyph-shapes";
import type { Pen, Stroke } from "./glyph-strokes";

/**
 * The aksara of the scribe's tables, drawn as strokes on palm-leaf paper
 * tiles (shapes in `glyph-shapes.ts`). An aksara without a shape (a
 * numbered leaf) shows its name in large type instead. Entry chips carry a
 * small copy of the shape beside the aksara's name.
 */

export const hasGlyph = (key: string | undefined): key is string => !!key && key in GLYPHS;

const FONT = "'Plus Jakarta Sans', system-ui, sans-serif";

/** Strokes of a glyph (or the sign's name) into a square of side `s` at (x, y). */
function drawGlyph(pen: Pen, key: string | undefined, text: string, x: number, y: number, side: number, ink: string) {
  pen.save();
  pen.translate(x, y);
  pen.strokeStyle = pen.fillStyle = ink;
  pen.lineCap = pen.lineJoin = "round";
  if (hasGlyph(key)) {
    pen.scale(side / 100, side / 100);
    pen.lineWidth = 9;
    const drawStroke = (stroke: Stroke) => stroke(pen);
    GLYPHS[key].forEach(drawStroke);
  } else {
    pen.font = `800 ${Math.round(side * (text.length > 2 ? 0.42 : 0.62))}px ${FONT}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(text, side / 2, side / 2 + side * 0.04);
  }
  pen.restore();
}

function spriteOf(canvas: HTMLCanvasElement, height: number) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false })
  );
  sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
  sprite.renderOrder = 6;
  return sprite;
}

function paper(pen: Pen, width: number, height: number, fill: string, border: string, row: number) {
  pen.fillStyle = fill;
  pen.strokeStyle = border;
  pen.lineWidth = 7;
  pen.beginPath();
  pen.roundRect(5, 5, width - 10, height - 10, row);
  pen.fill();
  pen.stroke();
}

interface Look {
  readonly paper: string;
  readonly ink: string;
  readonly frame: string;
}

/** A sign's tile: its glyph on palm-leaf paper, framed in the sign's own ink. */
export function makeGlyphTile(key: string | undefined, text: string, size: number, look: Look) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  const context = canvas.getContext("2d");
  if (context) {
    paper(context, 160, 160, look.paper, look.frame, 26);
    drawGlyph(context, key, text, 22, 22, 116, look.ink);
  }
  return spriteOf(canvas, size);
}

export interface ChipLook {
  readonly color: string;
  readonly background: string;
  readonly border: string;
}

/**
 * An entry chip: a small glyph beside a short text, sized like a text sprite
 * (letters are 2/3 of its height). No glyph key: only the text.
 */
export function makeGlyphChip(key: string | undefined, text: string, size: number, look: ChipLook) {
  const { background, border, color } = look;
  const fontPixels = 64;
  const height = Math.round(fontPixels * 1.5);
  const font = `700 ${fontPixels}px ${FONT}`;
  const probe = document.createElement("canvas").getContext("2d");
  if (probe) probe.font = font;
  const textWidth = probe ? probe.measureText(text).width : fontPixels * text.length * 0.6;
  const glyphWidth = hasGlyph(key) ? 70 : 0;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(textWidth + glyphWidth + fontPixels * 0.9);
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) {
    paper(context, canvas.width, height, background, border, height / 2.4);
    if (glyphWidth) drawGlyph(context, key, text, fontPixels * 0.42, (height - 62) / 2, 62, color);
    context.font = font;
    context.fillStyle = color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, (canvas.width + glyphWidth) / 2, height / 2 + 3);
  }
  return spriteOf(canvas, size);
}
