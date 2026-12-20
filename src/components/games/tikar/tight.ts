import * as THREE from "three";
import type { TextSpriteOptions } from "../engine/text-sprite";

/**
 * A text sprite with a slim pill (the plates of the phone layout): the same
 * 64 px bold font as the engine's signs on a 74 px tall canvas with 14 px
 * side padding, so the glyphs fill more of the sprite. `tilt` turns it on
 * screen (counter-clockwise) to lie along a row or column of the loom.
 */

const FONT_PIXELS = 64;
const HEIGHT = 74;
const PAD = 14;

export function tightSprite(text: string, options: TextSpriteOptions, tilt = 0) {
  const { background, border, color } = options;
  const size = options.size ?? 0.42;
  const font = `700 ${FONT_PIXELS}px ${options.font ?? "'Plus Jakarta Sans', system-ui, sans-serif"}`;
  const measure = document.createElement("canvas").getContext("2d");
  if (measure) measure.font = font;
  const textWidth = measure ? measure.measureText(text).width : FONT_PIXELS * text.length * 0.6;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(textWidth + 2 * PAD);
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    if (background) {
      context.fillStyle = background;
      context.beginPath();
      context.roundRect(2, 2, canvas.width - 4, HEIGHT - 4, (HEIGHT - 4) / 2.4);
      context.fill();
      if (border) {
        context.strokeStyle = border;
        context.lineWidth = 5;
        context.stroke();
      }
    }
    context.font = font;
    context.fillStyle = color ?? "#181c26";
    context.strokeStyle = context.fillStyle;
    context.lineWidth = 2.5;
    context.lineJoin = "round";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.strokeText(text, canvas.width / 2, HEIGHT / 2 + 3);
    context.fillText(text, canvas.width / 2, HEIGHT / 2 + 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, rotation: tilt })
  );
  sprite.scale.set((size * canvas.width) / HEIGHT, size, 1);
  sprite.renderOrder = 5;
  sprite.userData.base = sprite.scale.clone();
  return sprite;
}
