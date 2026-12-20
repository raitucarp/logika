import * as THREE from "three";

/** Canvas height of a tag and its glyph size as a share of it (the same as `makeScreenLabel`, so `sizeLabels` fits). */
const CANVAS_HEIGHT = 96;
const glyphShare = 0.7;
const FONT = `bold ${Math.round(CANVAS_HEIGHT * glyphShare)}px system-ui, sans-serif`;

/** Draws a rounded tag with `text` on a fresh canvas texture; returns it with its width-to-height ratio. */
function paint(text: string, background: string, foreground: string) {
  const probe = document.createElement("canvas").getContext("2d");
  if (probe) probe.font = FONT;
  const width = Math.ceil((probe?.measureText(text).width ?? text.length * 38) + 34);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = CANVAS_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.beginPath();
    context.roundRect(2, 4, width - 4, CANVAS_HEIGHT - 8, 22);
    context.fill();
    context.fillStyle = foreground;
    context.font = FONT;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, width / 2, CANVAS_HEIGHT / 2 + 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, aspect: width / CANVAS_HEIGHT };
}

/**
 * A screen-sized tag whose text can change (see `retag`): it never shrinks with distance and is drawn on top of
 * the scene, so no crate or figure ever hides it. `anchor` is the sprite's pivot (0.5, 0.5 is its centre).
 */
export function makeTag(
  text: string,
  background: string,
  foreground = "#ffffff",
  anchor: [number, number] = [0.5, 0.5]
) {
  const { texture, aspect } = paint(text, background, foreground);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, sizeAttenuation: false, depthTest: false })
  );
  sprite.center.set(anchor[0], anchor[1]);
  sprite.renderOrder = 5;
  sprite.userData = { aspect, text, background, foreground };
  return sprite;
}

/** Gives a tag new text (a no-op when it already shows it), keeping its colours and pivot. */
export function retag(sprite: THREE.Sprite, text: string) {
  const {
    text: shown,
    background = "",
    foreground = "#ffffff",
  }: { text?: string; background?: string; foreground?: string } = sprite.userData;
  if (shown === text) return;
  const { texture, aspect } = paint(text, background, foreground);
  sprite.material.map?.dispose();
  sprite.material.map = texture;
  sprite.material.needsUpdate = true;
  sprite.userData.aspect = aspect;
  sprite.userData.text = text;
}
