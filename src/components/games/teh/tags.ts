import * as THREE from "three";
import { match } from "ts-pattern";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { SIZE, SY, SZ } from "./plan";
import { label, retext } from "./sprites";

/**
 * Floating tags: the label over the aimed bush (its blend and whether the
 * trolley can go there, and on which rail) and the names of the two bound
 * lines of a range order. Their size follows the text scale of the plan.
 */

export type HoverTone = "new" | "old" | "no";

interface LastState {
  hover: string;
  tone: HoverTone;
  lo: string;
  hi: string;
}

export function buildTags(palette: GamePalette) {
  const { ink, paper, sage, gold, soga, nila } = palette;
  const scale = { k: 1 };
  const hoverLook = (tone: HoverTone) => ({
    color: ink,
    background: paper,
    border: match(tone)
      .with("old", () => sage)
      .with("new", () => gold)
      .otherwise(() => soga),
    size: SIZE.hover * scale.k,
  });
  const boundLook = (color: string) => ({ color: paper, background: color, border: ink, size: SIZE.bound * scale.k });
  const hover = label(" ", hoverLook("new"));
  const otherSprite = label(" ", boundLook(nila));
  const hi = label(" ", boundLook(soga));
  [hover, otherSprite, hi].forEach((sprite) => {
    sprite.visible = false;
  });
  hover.renderOrder = 9;
  const group = addAll(new THREE.Group(), otherSprite, hi, hover);
  const last: LastState = { hover: "", tone: "new", lo: "", hi: "" };

  /** The tag over a bush at site point (x, z), or none. */
  const showHover = (at: { readonly x: number; readonly z: number } | null, text: string, tone: HoverTone) => {
    hover.visible = !!at;
    if (!at) return;
    if (text !== last.hover || tone !== last.tone) retext(hover, text, hoverLook(tone));
    Object.assign(last, { hover: text, tone });
    hover.position.set(at.x, 0.62 + (SIZE.hover * scale.k) / 2, at.z);
  };

  const showBound = (sprite: THREE.Sprite, key: "lo" | "hi", color: string, at: { readonly x: number; readonly z: number } | null, text: string) => {
    sprite.visible = !!at;
    if (!at) return;
    if (text !== last[key]) retext(sprite, text, boundLook(color));
    last[key] = text;
    sprite.position.set(at.x, 0.3, at.z);
  };

  /** Lifts the tag that shows higher on screen until the two tags no longer overlap. */
  const separate = () => {
    const sy = ({ position }: THREE.Sprite) => SY * position.y - SZ * position.z;
    const [low, high] = sy(otherSprite) <= sy(hi) ? [otherSprite, hi] : [hi, otherSprite];
    const isApart = Math.abs(otherSprite.position.x - hi.position.x) >= (otherSprite.scale.x + hi.scale.x) / 2 + 0.05;
    const gap = sy(high) - sy(low);
    const need = (low.scale.y + high.scale.y) / 2 + 0.05;
    if (!isApart && gap < need) high.position.y += (need - gap) / SY;
  };

  /** The names of the bound lines (null hides them). */
  const showBounds = (b: { readonly lo: { readonly x: number; readonly z: number }; readonly hi: { readonly x: number; readonly z: number }; readonly loText: string; readonly hiText: string } | null) => {
    showBound(otherSprite, "lo", nila, b?.lo ?? null, b?.loText ?? "");
    showBound(hi, "hi", soga, b?.hi ?? null, b?.hiText ?? "");
    if (b) separate();
  };

  /** A new text scale: every tag is redrawn at its size. */
  const rescale = (k: number) => {
    scale.k = k;
    Object.assign(last, { hover: "", lo: "", hi: "" });
  };

  return { group, showHover, showBounds, rescale };
}

export type Tags = ReturnType<typeof buildTags>;
