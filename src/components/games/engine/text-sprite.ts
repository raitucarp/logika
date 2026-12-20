import * as THREE from "three";

const FONT_PIXELS = 64;
const DEFAULT_FONT_FAMILY = "'Plus Jakarta Sans', system-ui, sans-serif";
const DEFAULT_TEXT_COLOR = "#181c26";
const DEFAULT_SIZE = 0.42;
/** Room around the text, as a share of the font size. */
const SIDE_ROOM = 0.9;
const LINE_HEIGHT = 1.5;
/** Width of one character when no canvas is available to measure with. */
const FALLBACK_CHARACTER_WIDTH = 0.6;

export interface TextSpriteOptions {
  readonly color?: string;
  readonly background?: string;
  readonly border?: string;
  readonly size?: number;
  readonly font?: string;
}

const measureText = (text: string, font: string) => {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return FONT_PIXELS * text.length * FALLBACK_CHARACTER_WIDTH;
  context.font = font;
  return context.measureText(text).width;
};

const drawPlate = (context: CanvasRenderingContext2D, background?: string, border?: string) => {
  if (!background) return;
  const { width, height } = context.canvas;
  context.fillStyle = background;
  context.beginPath();
  context.roundRect(4, 4, width - 8, height - 8, height / 2.4);
  context.fill();
  if (!border) return;
  context.strokeStyle = border;
  context.lineWidth = 5;
  context.stroke();
};

const drawText = (context: CanvasRenderingContext2D, text: string, font: string, color: string) => {
  const { width, height } = context.canvas;
  const centerX = width / 2;
  const centerY = height / 2 + 3;
  context.font = font;
  context.fillStyle = color;
  context.strokeStyle = context.fillStyle;
  context.lineWidth = 2.5; // thickens hairline glyphs such as ℕ ℤ ℚ ℝ 𝔹
  context.lineJoin = "round";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.strokeText(text, centerX, centerY);
  context.fillText(text, centerX, centerY);
};

/** Camera-facing text label drawn to a canvas texture. */
export function makeTextSprite(text: string, options: TextSpriteOptions = {}) {
  const { color = DEFAULT_TEXT_COLOR, background, border } = options;
  const { size = DEFAULT_SIZE, font: fontFamily = DEFAULT_FONT_FAMILY } = options;
  const font = `700 ${FONT_PIXELS}px ${fontFamily}`;
  const textWidth = measureText(text, font);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(textWidth + FONT_PIXELS * SIDE_ROOM);
  canvas.height = Math.ceil(FONT_PIXELS * LINE_HEIGHT);
  const context = canvas.getContext("2d");
  if (context) {
    drawPlate(context, background, border);
    drawText(context, text, font, color);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set((size * canvas.width) / canvas.height, size, 1);
  sprite.renderOrder = 5;
  return sprite;
}

/** The size a label was drawn at, which its maker keeps in `userData.base`; hover effects scale from it. */
export const baseScaleOf = ({ userData }: THREE.Object3D): THREE.Vector3 => userData.base;
