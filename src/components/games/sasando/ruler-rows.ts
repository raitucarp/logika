import * as THREE from "three";
import { times } from "lodash-es";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { label, retext } from "./sprites";

/**
 * The ruler of pitches on the left of the frame (tick marks with exact
 * labels, following the window as it zooms) and the label rows: the pitch
 * of each heard turn above its string, a second tuning's pitch below it.
 * Sprites are pooled and only redrawn when their text changes.
 */

const MAX_TICKS = 12;

/** A label at text scale k whose text can change later. */
export function sizedLabel(text: string, opts: TextSpriteOptions, k: number) {
  const sprite = label(text || " ", opts);
  sprite.userData.k = k;
  sprite.userData.text = text;
  sprite.scale.multiplyScalar(k);
  return sprite;
}

/** Redraws a pooled label only when its text changed; hides it when empty. */
export function setText(sprite: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  const { userData } = sprite;
  sprite.visible = text !== "";
  if (text === "" || userData.text === text) return;
  userData.text = text;
  retext(sprite, text, opts);
}

export function makeRulerRows(plan: Plan, palette: GamePalette) {
  const { ink, paper } = palette;
  const { xL, rulerX, W, xs, rowY, isStagger, topRows, bottomRows } = plan;
  const group = new THREE.Group();
  const rulerStyle = { color: ink, size: SIZE.ruler };
  const rowStyle = { color: ink, size: SIZE.row, background: paper };
  const tickGeo = new THREE.BoxGeometry(0.16, 0.025, 0.03);
  const tickMat = new THREE.MeshBasicMaterial({ color: ink });
  const ticks = times(MAX_TICKS, () => {
    const mark = new THREE.Mesh(tickGeo, tickMat);
    mark.position.x = xL - 0.06;
    const text = sizedLabel("", rulerStyle, plan.k);
    text.position.x = rulerX;
    return { mark, text, value: 0 };
  });
  const row = (subs: number[]) =>
    times(subs.length ? W : 0, (n) => {
      const sprite = sizedLabel("", rowStyle, plan.k);
      sprite.position.set(xs(n), rowY(subs[isStagger ? n % 2 : 0] ?? 0), 0.08);
      return sprite;
    });
  const top = row(topRows);
  const bottom = row(bottomRows);
  addAll(group, ...ticks.flatMap(({ mark, text }) => [mark, text]), ...top, ...bottom);

  const setRuler = (marks: { readonly value: number; readonly text: string }[]) =>
    ticks.forEach((tick, index) => {
      const mark = marks[index];
      tick.mark.visible = !!mark;
      setText(tick.text, mark?.text ?? "", rulerStyle);
      tick.value = mark?.value ?? 0;
    });

  const setRows = (a: string[], b: string[]) => {
    top.forEach((sprite, index) => setText(sprite, a[index] ?? "", rowStyle));
    bottom.forEach((sprite, index) => setText(sprite, bottomRows.length ? (b[index] ?? "") : "", rowStyle));
  };

  /** Follows the (animated) window: `yOf` maps a pitch to a height on the frame. */
  const place = (yOf: (v: number) => number, inside: (v: number) => boolean) =>
    ticks.forEach((tick) => {
      const { mark } = tick;
      const y = yOf(tick.value);
      mark.position.y = y;
      tick.text.position.y = y;
      const isShown = mark.visible && inside(tick.value);
      tick.text.material.opacity = isShown ? 1 : 0;
      mark.scale.setScalar(isShown ? 1 : 0.001);
    });

  return { group, setRuler, setRows, place };
}

export type RulerRows = ReturnType<typeof makeRulerRows>;
