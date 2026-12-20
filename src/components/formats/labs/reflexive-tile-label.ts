import * as THREE from "three";

const CANVAS_WIDTH = 512;
const CANVAS_HEIGHT = 160;

/** A rounded label sprite whose font shrinks until the whole phrase fits on one line. */
export function makeFitLabel(text: string, backgroundColor: string, textColor = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = backgroundColor;
    context.beginPath();
    context.roundRect(12, 20, CANVAS_WIDTH - 24, CANVAS_HEIGHT - 40, 34);
    context.fill();
    context.strokeStyle = "rgba(255,255,255,0.5)";
    context.lineWidth = 4;
    context.stroke();
    const fit = (size: number): number => {
      context.font = `bold ${size}px system-ui, sans-serif`;
      return context.measureText(text).width <= CANVAS_WIDTH - 70 || size <= 22 ? size : fit(size - 4);
    };
    fit(64);
    context.fillStyle = textColor;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 2);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true }));
  sprite.scale.set(1.0, 0.31, 1);
  return sprite;
}
