import type * as THREE from "three";

/** Resize a text sprite to `height` world units, keeping the shape it was drawn with. */
export function sizeText(sprite: THREE.Sprite, height: number) {
  const { userData, scale } = sprite;
  const aspect: number = (userData.aspect ??= scale.x / scale.y);
  scale.set(aspect * height, height, 1);
  return sprite;
}
