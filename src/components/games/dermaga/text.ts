import type * as THREE from "three";

/** Resize a text sprite to `height` world units, keeping the shape it was drawn with. */
export function sizeText(sprite: THREE.Sprite, height: number) {
  const aspect = (sprite.userData.aspect ??= sprite.scale.x / sprite.scale.y) as number;
  sprite.scale.set(aspect * height, height, 1);
  return sprite;
}
