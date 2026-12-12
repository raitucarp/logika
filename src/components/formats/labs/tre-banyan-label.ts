import * as THREE from "three";

/** The lab's 3D stage: canvas height (CSS px) and vertical field of view; labels are sized against them. */
export const BANYAN_STAGE = { height: 400, fov: 40 };

/** On-screen height of a label sprite in CSS px; its text is a little over half of that (about 16 px). */
const LABEL_PX = 30;
const CANVAS_H = 96;
const FONT_PX = 52;

/**
 * A screen-sized label (it does not shrink with distance) that sits just above its anchor point:
 * a dark pill with light text, always drawn on top so twigs never hide it.
 */
export function makeMarkSprite(text: string) {
  const probe = document.createElement("canvas").getContext("2d");
  const font = `bold ${FONT_PX}px system-ui, sans-serif`;
  if (probe) probe.font = font;
  const width = Math.max(CANVAS_H, Math.ceil((probe?.measureText(text).width ?? FONT_PX) + 44));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(20, 32, 26, 0.92)";
    ctx.beginPath();
    ctx.roundRect(4, 6, width - 8, CANVAS_H - 12, (CANVAS_H - 12) / 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 240, 228, 0.55)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#f6f0e4";
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, CANVAS_H / 2 + 2);
  }
  const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), sizeAttenuation: false, depthTest: false, transparent: true });
  const sprite = new THREE.Sprite(mat);
  /** With size attenuation off, one unit of scale spans 2·tan(fov/2) / height of the screen per CSS px. */
  const unitsPerPx = (2 * Math.tan((BANYAN_STAGE.fov * Math.PI) / 360)) / BANYAN_STAGE.height;
  sprite.scale.set(LABEL_PX * unitsPerPx * (width / CANVAS_H), LABEL_PX * unitsPerPx, 1);
  sprite.center.set(0.5, -0.35);
  sprite.renderOrder = 10;
  return sprite;
}
