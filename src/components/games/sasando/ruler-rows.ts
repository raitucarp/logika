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
  const s = label(text || " ", opts);
  s.userData.k = k;
  s.userData.text = text;
  s.scale.multiplyScalar(k);
  return s;
}

/** Redraws a pooled label only when its text changed; hides it when empty. */
export function setText(s: THREE.Sprite, text: string, opts: TextSpriteOptions) {
  s.visible = text !== "";
  if (text === "" || s.userData.text === text) return;
  s.userData.text = text;
  retext(s, text, opts);
}

export function makeRulerRows(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const rulerStyle = { color: palette.ink, size: SIZE.ruler };
  const rowStyle = { color: palette.ink, size: SIZE.row, background: palette.paper };
  const tickGeo = new THREE.BoxGeometry(0.16, 0.025, 0.03);
  const tickMat = new THREE.MeshBasicMaterial({ color: palette.ink });
  const ticks = times(MAX_TICKS, () => {
    const mark = new THREE.Mesh(tickGeo, tickMat);
    mark.position.x = plan.xL - 0.06;
    const text = sizedLabel("", rulerStyle, plan.k);
    text.position.x = plan.rulerX;
    return { mark, text, value: 0 };
  });
  const row = (subs: number[]) =>
    times(subs.length ? plan.W : 0, (n) => {
      const s = sizedLabel("", rowStyle, plan.k);
      s.position.set(plan.xs(n), plan.rowY(subs[plan.stagger ? n % 2 : 0] ?? 0), 0.08);
      return s;
    });
  const top = row(plan.topRows);
  const bottom = row(plan.bottomRows);
  addAll(group, ...ticks.flatMap((t) => [t.mark, t.text]), ...top, ...bottom);

  const setRuler = (marks: { value: number; text: string }[]) =>
    ticks.forEach((t, i) => {
      const m = marks[i];
      t.mark.visible = !!m;
      setText(t.text, m?.text ?? "", rulerStyle);
      t.value = m?.value ?? 0;
    });

  const setRows = (a: string[], b: string[]) => {
    top.forEach((s, n) => setText(s, a[n] ?? "", rowStyle));
    bottom.forEach((s, n) => setText(s, plan.bottomRows.length ? (b[n] ?? "") : "", rowStyle));
  };

  /** Follows the (animated) window: `yOf` maps a pitch to a height on the frame. */
  const place = (yOf: (v: number) => number, inside: (v: number) => boolean) =>
    ticks.forEach((t) => {
      const y = yOf(t.value);
      t.mark.position.y = y;
      t.text.position.y = y;
      const show = t.mark.visible && inside(t.value);
      t.text.material.opacity = show ? 1 : 0;
      t.mark.scale.setScalar(show ? 1 : 0.001);
    });

  return { group, setRuler, setRows, place };
}

export type RulerRows = ReturnType<typeof makeRulerRows>;
