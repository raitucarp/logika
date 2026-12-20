import * as THREE from "three";
import { map, max } from "lodash-es";
import type { GamePalette } from "../engine";

export const disposeSprite = (sprite: THREE.Sprite) => {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
};

/** Rounded paper rectangle of w × h world units. */
export function makeBackdrop(width: number, height: number, palette: GamePalette) {
  const { paperDeep, ink } = palette;
  const pixels = 90;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(8, Math.ceil(width * pixels));
  canvas.height = Math.max(8, Math.ceil(height * pixels));
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = paperDeep;
    context.strokeStyle = ink;
    context.lineWidth = 5;
    context.beginPath();
    context.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 22);
    context.fill();
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.94, depthTest: false, depthWrite: false })
  );
  sprite.scale.set(width, height, 1);
  sprite.renderOrder = 6;
  return sprite;
}

const readY = ({ scale }: THREE.Sprite) => scale.y;

export const createHeight = (row: THREE.Sprite[]) => max(map(row, readY)) ?? 0;

export const readX = ({ scale }: THREE.Sprite) => scale.x;
