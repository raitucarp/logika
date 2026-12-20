import * as THREE from "three";

const CANVAS_HEIGHT = 80;
const FONT = 46;

/**
 * A painted card like `card`, but its canvas keeps the plate's own proportions, so a long text such as
 * "[f] = [k] = [g]" stays as tall as a short one instead of being squeezed into a 128 × 80 canvas. Faces +z.
 */
export function wideCard(text: string, background: string, foreground: string, width: number, height: number) {
  const canvasWidth = Math.round((CANVAS_HEIGHT * width) / height);
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = CANVAS_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvasWidth, CANVAS_HEIGHT);
    context.strokeStyle = foreground;
    context.lineWidth = 3;
    context.strokeRect(3, 3, canvasWidth - 6, CANVAS_HEIGHT - 6);
    context.fillStyle = foreground;
    context.font = `bold ${FONT}px Georgia, serif`;
    const fit = Math.min(FONT, Math.floor((FONT * (canvasWidth - 12)) / Math.max(1, context.measureText(text).width)));
    context.font = `bold ${fit}px Georgia, serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvasWidth / 2, 43);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })
  );
}
