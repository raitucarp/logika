import * as THREE from "three";

const H = 80;
const FONT = 46;

/**
 * A painted card like `card`, but its canvas keeps the plate's own proportions, so a long text such as
 * "[f] = [k] = [g]" stays as tall as a short one instead of being squeezed into a 128 × 80 canvas. Faces +z.
 */
export function wideCard(text: string, bg: string, fg: string, w: number, h: number) {
  const W = Math.round((H * w) / h);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, W - 6, H - 6);
    ctx.fillStyle = fg;
    ctx.font = `bold ${FONT}px Georgia, serif`;
    const fit = Math.min(FONT, Math.floor((FONT * (W - 12)) / Math.max(1, ctx.measureText(text).width)));
    ctx.font = `bold ${fit}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, 43);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
}
