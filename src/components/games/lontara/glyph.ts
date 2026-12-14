import * as THREE from "three";
import { GLYPHS, type Pen } from "./glyph-shapes";

/**
 * The aksara of the scribe's tables, drawn as strokes on palm-leaf paper
 * tiles (shapes in `glyph-shapes.ts`). An aksara without a shape (a
 * numbered leaf) shows its name in large type instead. Entry chips carry a
 * small copy of the shape beside the aksara's name.
 */

export const hasGlyph = (key: string | undefined): key is string => !!key && key in GLYPHS;

const FONT = "'Plus Jakarta Sans', system-ui, sans-serif";

/** Strokes of a glyph (or the sign's name) into a square of side `s` at (x, y). */
function drawGlyph(c: Pen, key: string | undefined, text: string, x: number, y: number, s: number, ink: string) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = c.fillStyle = ink;
  c.lineCap = c.lineJoin = "round";
  if (hasGlyph(key)) {
    c.scale(s / 100, s / 100);
    c.lineWidth = 9;
    GLYPHS[key].forEach((stroke) => stroke(c));
  } else {
    c.font = `800 ${Math.round(s * (text.length > 2 ? 0.42 : 0.62))}px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, s / 2, s / 2 + s * 0.04);
  }
  c.restore();
}

function spriteOf(canvas: HTMLCanvasElement, height: number) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false }));
  sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
  sprite.renderOrder = 6;
  return sprite;
}

function paper(c: Pen, w: number, h: number, fill: string, border: string, r: number) {
  c.fillStyle = fill;
  c.strokeStyle = border;
  c.lineWidth = 7;
  c.beginPath();
  c.roundRect(5, 5, w - 10, h - 10, r);
  c.fill();
  c.stroke();
}

/** A sign's tile: its glyph on palm-leaf paper, framed in the sign's own ink. */
export function makeGlyphTile(key: string | undefined, text: string, size: number, look: { paper: string; ink: string; frame: string }) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  const c = canvas.getContext("2d");
  if (c) {
    paper(c, 160, 160, look.paper, look.frame, 26);
    drawGlyph(c, key, text, 22, 22, 116, look.ink);
  }
  return spriteOf(canvas, size);
}

export interface ChipLook {
  color: string;
  background: string;
  border: string;
}

/**
 * An entry chip: a small glyph beside a short text, sized like a text sprite
 * (letters are 2/3 of its height). No glyph key: only the text.
 */
export function makeGlyphChip(key: string | undefined, text: string, size: number, look: ChipLook) {
  const fontPx = 64;
  const h = Math.round(fontPx * 1.5);
  const font = `700 ${fontPx}px ${FONT}`;
  const probe = document.createElement("canvas").getContext("2d");
  if (probe) probe.font = font;
  const textW = probe ? probe.measureText(text).width : fontPx * text.length * 0.6;
  const glyphW = hasGlyph(key) ? 70 : 0;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(textW + glyphW + fontPx * 0.9);
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (c) {
    paper(c, canvas.width, h, look.background, look.border, h / 2.4);
    if (glyphW) drawGlyph(c, key, text, fontPx * 0.42, (h - 62) / 2, 62, look.color);
    c.font = font;
    c.fillStyle = look.color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, (canvas.width + glyphW) / 2, h / 2 + 3);
  }
  return spriteOf(canvas, size);
}
