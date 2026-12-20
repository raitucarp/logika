import * as THREE from "three";
import { disposeSprite } from "./panel";
import { type Prop } from "./types";

export const SIDES: Record<Prop, number> = {
  reflexive: 40,
  irreflexive: 4,
  symmetric: 6,
  antisymmetric: 5,
  asymmetric: 3,
  transitive: 8,
  connected: 7,
};

export const WIDTH_PIXELS = 620;

export const SLOTS = 9;

export const BOTTOM = 0.2;

export const discardSprite = (sprite: THREE.Sprite) => {
  sprite.removeFromParent();
  disposeSprite(sprite);
};
