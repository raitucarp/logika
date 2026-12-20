import * as THREE from "three";
import { match } from "ts-pattern";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, screenY, size } from "./plan";
import { label, retext } from "./sprites";
import { constant } from "lodash-es";
import type { TileCoordinate } from "../engine/types";

/**
 * Floating tags: the label over the aimed bush (its blend and whether the
 * trolley can go there, and on which rail) and the names of the two bound
 * lines of a range order. Their size follows the text scale of the plan.
 */

export type HoverTone = "new" | "old" | "no";

interface LastState {
  hover: string;
  tone: HoverTone;
  low: string;
  high: string;
}

const setSpriteVisible = (sprite: THREE.Sprite) => {
  sprite.visible = false;
};

type ShowBoundKey = "low" | "high";

interface BoundLines {
  readonly low: { readonly x: number; readonly z: number };
  readonly high: { readonly x: number; readonly z: number };
  readonly lowText: string;
  readonly highText: string;
}

export function buildTags(palette: GamePalette) {
  const { ink, paper, sage, gold, soga, nila } = palette;
  const scale = { textScale: 1 };
  const hoverLook = (tone: HoverTone) => ({
    color: ink,
    background: paper,
    border: match(tone).with("old", constant(sage)).with("new", constant(gold)).otherwise(constant(soga)),
    size: SIZE.hover * scale.textScale,
  });
  const boundLook = (color: string) => ({
    color: paper,
    background: color,
    border: ink,
    size: SIZE.bound * scale.textScale,
  });
  const hover = label(" ", hoverLook("new"));
  const otherSprite = label(" ", boundLook(nila));
  const sprite = label(" ", boundLook(soga));
  [hover, otherSprite, sprite].forEach(setSpriteVisible);
  hover.renderOrder = 9;
  const group = addAll(new THREE.Group(), otherSprite, sprite, hover);
  const last: LastState = { hover: "", tone: "new", low: "", high: "" };

  /** The tag over a bush at site point (x, z), or none. */
  const showHover = (at: TileCoordinate | null, text: string, tone: HoverTone) => {
    hover.visible = !!at;
    if (!at) return;
    if (text !== last.hover || tone !== last.tone) retext(hover, text, hoverLook(tone));
    Object.assign(last, { hover: text, tone });
    hover.position.set(at.x, 0.62 + (SIZE.hover * scale.textScale) / 2, at.z);
  };

  const showBound = (
    sprite: THREE.Sprite,
    key: ShowBoundKey,
    color: string,
    at: TileCoordinate | null,
    text: string
  ) => {
    sprite.visible = !!at;
    if (!at) return;
    if (text !== last[key]) retext(sprite, text, boundLook(color));
    last[key] = text;
    sprite.position.set(at.x, 0.3, at.z);
  };

  /** Lifts the tag that shows higher on screen until the two tags no longer overlap. */
  const separate = () => {
    const otherScreenY = ({ position }: THREE.Sprite) => screenY * position.y - size * position.z;
    const [low, high] =
      otherScreenY(otherSprite) <= otherScreenY(sprite) ? [otherSprite, sprite] : [sprite, otherSprite];
    const isApart =
      Math.abs(otherSprite.position.x - sprite.position.x) >= (otherSprite.scale.x + sprite.scale.x) / 2 + 0.05;
    const gap = otherScreenY(high) - otherScreenY(low);
    const need = (low.scale.y + high.scale.y) / 2 + 0.05;
    if (!isApart && gap < need) high.position.y += (need - gap) / screenY;
  };

  /** The names of the bound lines (null hides them). */
  const showBounds = (boundLines: BoundLines | null) => {
    showBound(otherSprite, "low", nila, boundLines?.low ?? null, boundLines?.lowText ?? "");
    showBound(sprite, "high", soga, boundLines?.high ?? null, boundLines?.highText ?? "");
    if (boundLines) separate();
  };

  /** A new text scale: every tag is redrawn at its size. */
  const rescale = (textScale: number) => {
    scale.textScale = textScale;
    Object.assign(last, { hover: "", low: "", high: "" });
  };

  return { group, showHover, showBounds, rescale };
}

export type Tags = ReturnType<typeof buildTags>;
