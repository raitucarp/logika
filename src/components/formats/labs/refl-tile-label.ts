import * as THREE from "three";

const W = 512;
const H = 160;

/** A rounded label sprite whose font shrinks until the whole phrase fits on one line. */
export function makeFitLabel(text: string, bgColor: string, textColor = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(12, 20, W - 24, H - 40, 34);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 4;
    ctx.stroke();
    const fit = (size: number): number => {
      ctx.font = `bold ${size}px system-ui, sans-serif`;
      return ctx.measureText(text).width <= W - 70 || size <= 22 ? size : fit(size - 4);
    };
    fit(64);
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, W / 2, H / 2 + 2);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true }));
  sprite.scale.set(1.0, 0.31, 1);
  return sprite;
}
