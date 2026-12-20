import * as THREE from "three";
import { times } from "lodash-es";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { addAll } from "@/lib/three-add";
import { SIZE, type Plan } from "./plan";
import { label, retext } from "./sprites";

interface ListTickPartsInput {
  mark: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  text: THREE.Sprite;
}

interface Tick {
  mark: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  text: THREE.Sprite;
  value: number;
}

/**
 * The ruler of pitches on the left of the frame (tick marks with exact
 * labels, following the window as it zooms) and the label rows: the pitch
 * of each heard turn above its string, a second tuning's pitch below it.
 * Sprites are pooled and only redrawn when their text changes.
 */

const MAX_TICKS = 12;

/** A label at text scale k whose text can change later. */
export function sizedLabel(text: string, options: TextSpriteOptions, textScale: number) {
  const sprite = label(text || " ", options);
  sprite.userData.k = textScale;
  sprite.userData.text = text;
  sprite.scale.multiplyScalar(textScale);
  return sprite;
}

/** Redraws a pooled label only when its text changed; hides it when empty. */
export function setText(sprite: THREE.Sprite, text: string, options: TextSpriteOptions) {
  const { userData } = sprite;
  sprite.visible = text !== "";
  if (text === "" || userData.text === text) return;
  userData.text = text;
  retext(sprite, text, options);
}

const listTickParts = ({ mark, text }: ListTickPartsInput) => [mark, text];

interface Mark {
  readonly value: number;
  readonly text: string;
}

type YOfFunction = (pitch: number) => number;

type InsideFunction = (pitch: number) => boolean;

export function makeRulerRows(plan: Plan, palette: GamePalette) {
  const { ink, paper } = palette;
  const { leftX, rulerX, stringCount, stringPositions, rowY, isStagger, topRows, bottomRows } = plan;
  const group = new THREE.Group();
  const rulerStyle = { color: ink, size: SIZE.ruler };
  const rowStyle = { color: ink, size: SIZE.row, background: paper };
  const tickGeometry = new THREE.BoxGeometry(0.16, 0.025, 0.03);
  const tickMaterial = new THREE.MeshBasicMaterial({ color: ink });
  const createTick = () => {
    const mark = new THREE.Mesh(tickGeometry, tickMaterial);
    mark.position.x = leftX - 0.06;
    const text = sizedLabel("", rulerStyle, plan.textScale);
    text.position.x = rulerX;
    return { mark, text, value: 0 };
  };
  const ticks = times(MAX_TICKS, createTick);
  const row = (subs: number[]) => {
    const createSprite = (index: number) => {
      const sprite = sizedLabel("", rowStyle, plan.textScale);
      sprite.position.set(stringPositions(index), rowY(subs[isStagger ? index % 2 : 0] ?? 0), 0.08);
      return sprite;
    };
    return times(subs.length ? stringCount : 0, createSprite);
  };
  const top = row(topRows);
  const bottom = row(bottomRows);
  addAll(group, ...ticks.flatMap(listTickParts), ...top, ...bottom);

  const setRuler = (marks: Mark[]) => {
    const refreshTick = (tick: Tick, index: number) => {
      const mark = marks[index];
      tick.mark.visible = !!mark;
      setText(tick.text, mark?.text ?? "", rulerStyle);
      tick.value = mark?.value ?? 0;
    };
    return ticks.forEach(refreshTick);
  };

  const setRows = (first: string[], second: string[]) => {
    const writeTopLabel = (sprite: THREE.Sprite, index: number) => setText(sprite, first[index] ?? "", rowStyle);
    top.forEach(writeTopLabel);
    const writeBottomLabel = (sprite: THREE.Sprite, index: number) =>
      setText(sprite, bottomRows.length ? (second[index] ?? "") : "", rowStyle);
    bottom.forEach(writeBottomLabel);
  };

  /** Follows the (animated) window: `yOf` maps a pitch to a height on the frame. */
  const place = (yOf: YOfFunction, inside: InsideFunction) => {
    const placeTick = (tick: Tick) => {
      const { mark } = tick;
      const y = yOf(tick.value);
      mark.position.y = y;
      tick.text.position.y = y;
      const isShown = mark.visible && inside(tick.value);
      tick.text.material.opacity = isShown ? 1 : 0;
      mark.scale.setScalar(isShown ? 1 : 0.001);
    };
    return ticks.forEach(placeTick);
  };

  return { group, setRuler, setRows, place };
}

export type RulerRows = ReturnType<typeof makeRulerRows>;
