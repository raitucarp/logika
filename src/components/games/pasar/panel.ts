import * as THREE from "three";
import { times } from "lodash-es";

/**
 * Rows of the contract board drawn on canvas textures, so a badge row can
 * hold its shape icon, name and tag side by side at a readable size. Every
 * row shares the same pixel width, so the rows line up as one board.
 */

export const ROW_PIXELS = 64;
const FONT = "'Plus Jakarta Sans', system-ui, sans-serif";

export interface RowStyle {
  readonly width: number;
  /** Background of the row strip. */
  readonly fill: string;
  readonly ink: string;
}

export interface BadgeRow {
  readonly sides: number;
  readonly glyph: string;
  readonly name: string;
  readonly face: string;
  readonly glyphInk: string;
  /** Tag pill at the right ("harus ✓"); empty for badges the contract ignores. */
  readonly tag: string;
  readonly tagFill: string;
  readonly tagInk: string;
}

const canvasOf = (width: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = ROW_PIXELS;
  return { canvas, context: canvas.getContext("2d") };
};

const strip = (context: CanvasRenderingContext2D, style: RowStyle) => {
  context.fillStyle = style.fill;
  context.beginPath();
  context.roundRect(3, 3, style.width - 6, ROW_PIXELS - 6, 14);
  context.fill();
};

const text = (
  context: CanvasRenderingContext2D,
  value: string,
  x: number,
  pixels: number,
  color: string,
  align: CanvasTextAlign = "left"
) => {
  context.font = `700 ${pixels}px ${FONT}`;
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = "middle";
  context.fillText(value, x, ROW_PIXELS / 2 + 2);
};

/** Regular polygon with `sides` corners (a circle when there are many). */
const polygon = (
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  sides: number
) => {
  context.beginPath();
  const drawPolygonCorner = (index: number) => {
    const angle = -Math.PI / 2 + (index / sides) * Math.PI * 2;
    context.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
  };
  times(sides, drawPolygonCorner);
  context.closePath();
};

const toSprite = (canvas: HTMLCanvasElement, worldHeight: number) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false })
  );
  sprite.scale.set((worldHeight * canvas.width) / canvas.height, worldHeight, 1);
  sprite.renderOrder = 8;
  return sprite;
};

/** A plain line of the board (header or note), centred. */
export function lineSprite(value: string, style: RowStyle, worldHeight: number, pixels = 40) {
  const { canvas, context } = canvasOf(style.width);
  if (context) {
    strip(context, style);
    text(context, value, style.width / 2, pixels, style.ink, "center");
  }
  return toSprite(canvas, worldHeight);
}

/** A badge row: shape icon with glyph, name, and the contract's tag pill. */
export function badgeSprite(row: BadgeRow, style: RowStyle, worldHeight: number) {
  const { ink } = style;
  const { sides, face, glyph, glyphInk, name, tag, tagFill, tagInk } = row;
  const { canvas, context } = canvasOf(style.width);
  if (context) {
    strip(context, style);
    polygon(context, 38, ROW_PIXELS / 2, 25, sides);
    context.fillStyle = face;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = ink;
    context.stroke();
    text(context, glyph, 38, 40, glyphInk, "center");
    text(context, name, 76, 42, ink);
    if (tag) {
      context.font = `700 40px ${FONT}`;
      const width = context.measureText(tag).width + 28;
      context.fillStyle = tagFill;
      context.beginPath();
      context.roundRect(style.width - width - 10, 8, width, ROW_PIXELS - 16, 22);
      context.fill();
      text(context, tag, style.width - 10 - width / 2, 40, tagInk, "center");
    }
  }
  return toSprite(canvas, worldHeight);
}

export const disposeSprite = (sprite: THREE.Sprite) => {
  sprite.material.map?.dispose();
  sprite.material.dispose();
};
