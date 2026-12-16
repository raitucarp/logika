import * as THREE from "three";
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

export function buildTags(palette: GamePalette) {
  const scale = { k: 1 };
  const hoverLook = (tone: HoverTone) => ({
    color: palette.ink,
    background: palette.paper,
    border: tone === "old" ? palette.sage : tone === "new" ? palette.gold : palette.soga,
    size: SIZE.hover * scale.k,
  });
  const boundLook = (color: string) => ({ color: palette.paper, background: color, border: palette.ink, size: SIZE.bound * scale.k });
  const hover = label(" ", hoverLook("new"));
  const lo = label(" ", boundLook(palette.nila));
  const hi = label(" ", boundLook(palette.soga));
  [hover, lo, hi].forEach((s) => {
    s.visible = false;
  });
  hover.renderOrder = 9;
  const group = addAll(new THREE.Group(), lo, hi, hover);
  const last = { hover: "", tone: "new" as HoverTone, lo: "", hi: "" };

  /** The tag over a bush at site point (x, z), or none. */
  const showHover = (at: { x: number; z: number } | null, text: string, tone: HoverTone) => {
    hover.visible = !!at;
    if (!at) return;
    if (text !== last.hover || tone !== last.tone) retext(hover, text, hoverLook(tone));
    Object.assign(last, { hover: text, tone });
    hover.position.set(at.x, 0.62 + (SIZE.hover * scale.k) / 2, at.z);
  };

  const showBound = (sprite: THREE.Sprite, key: "lo" | "hi", color: string, at: { x: number; z: number } | null, text: string) => {
    sprite.visible = !!at;
    if (!at) return;
    if (text !== last[key]) retext(sprite, text, boundLook(color));
    last[key] = text;
    sprite.position.set(at.x, 0.3, at.z);
  };

  /** Lifts the tag that shows higher on screen until the two tags no longer overlap. */
  const separate = () => {
    const sy = (s: THREE.Sprite) => SY * s.position.y - SZ * s.position.z;
    const [low, high] = sy(lo) <= sy(hi) ? [lo, hi] : [hi, lo];
    const apart = Math.abs(lo.position.x - hi.position.x) >= (lo.scale.x + hi.scale.x) / 2 + 0.05;
    const gap = sy(high) - sy(low);
    const need = (low.scale.y + high.scale.y) / 2 + 0.05;
    if (!apart && gap < need) high.position.y += (need - gap) / SY;
  };

  /** The names of the bound lines (null hides them). */
  const showBounds = (b: { lo: { x: number; z: number }; hi: { x: number; z: number }; loText: string; hiText: string } | null) => {
    showBound(lo, "lo", palette.nila, b?.lo ?? null, b?.loText ?? "");
    showBound(hi, "hi", palette.soga, b?.hi ?? null, b?.hiText ?? "");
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
