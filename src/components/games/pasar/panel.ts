import * as THREE from "three";
import { times } from "lodash-es";

/**
 * Rows of the contract board drawn on canvas textures, so a badge row can
 * hold its shape icon, name and tag side by side at a readable size. Every
 * row shares the same pixel width, so the rows line up as one board.
 */

export const ROW_PX = 64;
const FONT = "'Plus Jakarta Sans', system-ui, sans-serif";

export interface RowStyle {
  width: number;
  /** Background of the row strip. */
  fill: string;
  ink: string;
}

export interface BadgeRow {
  sides: number;
  glyph: string;
  name: string;
  face: string;
  glyphInk: string;
  /** Tag pill at the right ("harus ✓"); empty for badges the contract ignores. */
  tag: string;
  tagFill: string;
  tagInk: string;
}

const canvasOf = (width: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = ROW_PX;
  return { canvas, ctx: canvas.getContext("2d") };
};

const strip = (ctx: CanvasRenderingContext2D, style: RowStyle) => {
  ctx.fillStyle = style.fill;
  ctx.beginPath();
  ctx.roundRect(3, 3, style.width - 6, ROW_PX - 6, 14);
  ctx.fill();
};

const text = (ctx: CanvasRenderingContext2D, value: string, x: number, px: number, color: string, align: CanvasTextAlign = "left") => {
  ctx.font = `700 ${px}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, ROW_PX / 2 + 2);
};

/** Regular polygon with `sides` corners (a circle when there are many). */
const polygon = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, sides: number) => {
  ctx.beginPath();
  times(sides, (i) => {
    const a = -Math.PI / 2 + (i / sides) * Math.PI * 2;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });
  ctx.closePath();
};

const toSprite = (canvas: HTMLCanvasElement, worldHeight: number) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false }));
  sprite.scale.set((worldHeight * canvas.width) / canvas.height, worldHeight, 1);
  sprite.renderOrder = 8;
  return sprite;
};

/** A plain line of the board (header or note), centred. */
export function lineSprite(value: string, style: RowStyle, worldHeight: number, px = 40) {
  const { canvas, ctx } = canvasOf(style.width);
  if (ctx) {
    strip(ctx, style);
    text(ctx, value, style.width / 2, px, style.ink, "center");
  }
  return toSprite(canvas, worldHeight);
}

/** A badge row: shape icon with glyph, name, and the contract's tag pill. */
export function badgeSprite(row: BadgeRow, style: RowStyle, worldHeight: number) {
  const { canvas, ctx } = canvasOf(style.width);
  if (ctx) {
    strip(ctx, style);
    polygon(ctx, 38, ROW_PX / 2, 25, row.sides);
    ctx.fillStyle = row.face;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = style.ink;
    ctx.stroke();
    text(ctx, row.glyph, 38, 40, row.glyphInk, "center");
    text(ctx, row.name, 76, 42, style.ink);
    if (row.tag) {
      ctx.font = `700 40px ${FONT}`;
      const w = ctx.measureText(row.tag).width + 28;
      ctx.fillStyle = row.tagFill;
      ctx.beginPath();
      ctx.roundRect(style.width - w - 10, 8, w, ROW_PX - 16, 22);
      ctx.fill();
      text(ctx, row.tag, style.width - 10 - w / 2, 40, row.tagInk, "center");
    }
  }
  return toSprite(canvas, worldHeight);
}

export const disposeSprite = (s: THREE.Sprite) => {
  s.material.map?.dispose();
  s.material.dispose();
};
