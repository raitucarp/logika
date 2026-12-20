import * as THREE from "three";

/** The lab's 3D stage: canvas height (CSS px) and vertical field of view; labels are sized against them. */
export const BANYAN_STAGE = { height: 400, fieldOfView: 40 };

/** On-screen height of a label sprite in CSS px; its text is a little over half of that (about 16 px). */
const LABEL_PIXELS = 30;
const CANVAS_HEIGHT = 96;
const FONT_PIXELS = 52;

/**
 * A screen-sized label (it does not shrink with distance) that sits just above its anchor point:
 * a dark pill with light text, always drawn on top so twigs never hide it.
 */
export function makeMarkSprite(text: string) {
  const probe = document.createElement("canvas").getContext("2d");
  const font = `bold ${FONT_PIXELS}px system-ui, sans-serif`;
  if (probe) probe.font = font;
  const width = Math.max(CANVAS_HEIGHT, Math.ceil((probe?.measureText(text).width ?? FONT_PIXELS) + 44));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = CANVAS_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "rgba(20, 32, 26, 0.92)";
    context.beginPath();
    context.roundRect(4, 6, width - 8, CANVAS_HEIGHT - 12, (CANVAS_HEIGHT - 12) / 2);
    context.fill();
    context.strokeStyle = "rgba(246, 240, 228, 0.55)";
    context.lineWidth = 4;
    context.stroke();
    context.fillStyle = "#f6f0e4";
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, width / 2, CANVAS_HEIGHT / 2 + 2);
  }
  const material = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas),
    sizeAttenuation: false,
    depthTest: false,
    transparent: true,
  });
  const sprite = new THREE.Sprite(material);
  /** With size attenuation off, one unit of scale spans 2·tan(fov/2) / height of the screen per CSS px. */
  const unitsPerPixels = (2 * Math.tan((BANYAN_STAGE.fieldOfView * Math.PI) / 360)) / BANYAN_STAGE.height;
  sprite.scale.set(LABEL_PIXELS * unitsPerPixels * (width / CANVAS_HEIGHT), LABEL_PIXELS * unitsPerPixels, 1);
  sprite.center.set(0.5, -0.35);
  sprite.renderOrder = 10;
  return sprite;
}
