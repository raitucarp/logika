import * as THREE from "three";
import { pickable } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { retext, textSprite } from "./sprites";

/**
 * A clickable in-world plaque: a text sprite plus a larger invisible sprite
 * around it, so the hit area is generous (players missed small plaques).
 * The group carries the pick data.
 */

export interface Plaque {
  readonly group: THREE.Group;
  readonly sprite: THREE.Sprite;
  readonly hit: THREE.Sprite;
  readonly set: (text: string, options: TextSpriteOptions) => void;
}

const PAD_X = 0.35;
const PAD_Y = 0.22;

export function makePlaque(text: string, options: TextSpriteOptions, data: Record<string, unknown>): Plaque {
  const group = pickable(new THREE.Group(), data);
  const sprite = textSprite(text, options);
  const hit = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  const fitHit = () => hit.scale.set(sprite.scale.x + PAD_X, sprite.scale.y + PAD_Y, 1);
  fitHit();
  group.add(sprite, hit);
  return {
    group,
    sprite,
    hit,
    set: (text, textSpriteOptions) => {
      retext(sprite, text, textSpriteOptions);
      fitHit();
    },
  };
}
