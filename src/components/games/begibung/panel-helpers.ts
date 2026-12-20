import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { Piece } from "./panel-plan";
import { otherSize } from "./plan";
import { hitBox, label } from "./sprites";

interface CreateHeightInput {
  size: number;
}

interface Text {
  readonly text: string;
  readonly size: number;
  readonly ink: string;
}

export function piece<Id>(
  otherPiece: Piece<Id>,
  data: Record<string, unknown>,
  color: string,
  texts: Text[],
  textScale: number
) {
  const { depth } = otherPiece;
  const group = pickable(new THREE.Group(), data);
  group.position.set(otherPiece.x, 0, otherPiece.z);
  const cap = makeBlock(otherPiece.width - 0.06, 0.14, depth - 0.06, { color, halftone: 0.3 }, 0.05);
  const createHeight = ({ size }: CreateHeightInput) => size * textScale;
  const heights = map(texts, createHeight);
  const separator = texts.length > 1 ? (heights[0] + heights[1]) / 2 + 0.06 : 0;
  const createSprite = (text: Text, index: number) => {
    const { ink, size } = text;
    const sprite = label(text.text, { color: ink, size });
    sprite.position.set(0, 0.2, texts.length > 1 ? (index === 0 ? -separator / 2 : separator / 2) / otherSize : 0);
    return sprite;
  };
  const sprites = map(texts, createSprite);
  group.add(cap, ...sprites, hitBox(otherPiece.width, 0.5, depth));
  const life = { press: 9, isHot: false };
  return {
    group,
    cap,
    sprites,
    press: () => (life.press = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    setColor: (newColor: string) => cap.material.color.set(newColor),
    tick: (deltaSeconds: number) => {
      life.press += deltaSeconds;
      const y = -Math.sin(Math.min(life.press * 12, Math.PI)) * 0.07 + (life.isHot ? 0.04 : 0);
      cap.position.y += (y - cap.position.y) * (1 - Math.exp(-deltaSeconds * 18));
    },
  };
}
