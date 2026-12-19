import * as THREE from "three";
import { clamp, forEach, map, max, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, growth, type TextFit } from "./fit";
import { fill } from "./notation";
import { fromScreen, toScreen, type Layout } from "./layout";
import { retext, textSprite } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * The two coordinate axes as structures: jetty posts (first coordinate, A) on
 * the left edge of the bay and the bridge with its spans (second coordinate,
 * B) on the back edge. Each post and span carries its own value in its sign.
 * The two name signs sit side by side above the posts and the bridge, so
 * the composition stays narrow whatever the text size.
 */

const WOOD = "#7a5236";
export const POST_INK = "#b83b2a";
export const SPAN_INK = "#1f5c6e";
/** Hovered post and span signs grow by this much. */
const BOOST = 1.35;
const NAME_GAP = 0.12;

/** Screen distance between neighbouring signs: across and up or down. */
const S2H = Math.SQRT1_2;
const S6H = 1 / Math.sqrt(6);

export function buildAxes(spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, fit: TextFit) {
  const { paper } = palette;
  const { postsSign, spansSign } = labels;
  const { axes, names } = spec;
  const { rows, cols, postX, bridgeZ, deckY } = layout;
  const look = (border: string, isOn: boolean) =>
    isOn
      ? { color: paper, background: border, border: palette.ink, size: 0.36 }
      : { color: palette.ink, background: paper, border, size: 0.36 };
  const sign = (text: string, border: string) => {
    const sprite = textSprite(text, look(border, false));
    sprite.userData.text = text;
    return sprite;
  };
  const group = new THREE.Group();
  const wood = makeRisoMaterial({ color: WOOD, halftone: 0.4 });
  const pileGeo = new THREE.CylinderGeometry(0.085, 0.1, 1.15, 10);

  const postSigns = map(range(rows), (index) => {
    const pile = shadowed(new THREE.Mesh(pileGeo, wood));
    pile.position.set(postX, 0.12, index);
    const cap = makeBlock(0.26, 0.06, 0.26, { color: POST_INK, halftone: 0.3 }, 0.03);
    cap.position.set(postX, 0.69, index);
    const sprite = sign(axes[0][index], POST_INK);
    sprite.position.set(postX, 0.98, index);
    group.add(pile, cap, sprite);
    return sprite;
  });

  const deckLength = cols + 2.65;
  const deck = makeBlock(deckLength, 0.1, 0.56, { color: "#b0784a", halftone: 0.35 }, 0.04);
  deck.position.set(-2.2 + deckLength / 2, deckY - 0.1, bridgeZ);
  const railGeo = new THREE.BoxGeometry(deckLength, 0.05, 0.05);
  forEach([-0.25, 0.25], (dz) => {
    const rail = shadowed(new THREE.Mesh(railGeo, wood));
    rail.position.set(-2.2 + deckLength / 2, deckY + 0.22, bridgeZ + dz);
    group.add(rail);
  });
  const pierGeo = new THREE.CylinderGeometry(0.07, 0.08, deckY + 0.5, 8);
  forEach(range(cols + 1), (index) => {
    const pier = shadowed(new THREE.Mesh(pierGeo, wood));
    pier.position.set(index - 0.5, (deckY - 0.5) / 2, bridgeZ);
    group.add(pier);
  });
  group.add(deck);

  const spanSigns = map(range(cols), (index) => {
    const sprite = sign(axes[1][index], SPAN_INK);
    sprite.position.set(index, deckY + 0.55, bridgeZ);
    group.add(sprite);
    return sprite;
  });

  const postsName = textSprite(fill(postsSign, { name: names[0] }), {
    color: paper,
    background: POST_INK,
    border: palette.ink,
    size: 0.28,
  });
  postsName.position.set(postX, 0.85, rows - 0.1 + 0.45);
  const spansName = textSprite(fill(spansSign, { name: names[1] }), {
    color: paper,
    background: SPAN_INK,
    border: palette.ink,
    size: 0.28,
  });
  spansName.position.set(cols + 0.55, 1.3, bridgeZ);
  group.add(postsName, spansName);

  /** Hover growth that keeps a sign clear of its neighbours (0.71 across and 0.41 up or down on screen). */
  const boostFor = (sprite: THREE.Sprite) => {
    const { userData } = sprite;
    const k = growth(sprite, fit);
    const [w, h] = [userData.base.x * k, userData.base.y * k];
    return clamp(Math.max((2 * (S2H - 0.04) - w) / w, (2 * (S6H - 0.02) - h) / h), 1, BOOST);
  };

  /** The hovered post and span signs turn solid and grow as far as their neighbours allow. */
  const light = (signs: THREE.Sprite[], ink: string, on: number | null) =>
    forEach(signs, (sign, index) => {
      const { userData } = sign;
      const isWanted = index === on;
      if (!!userData.lit !== isWanted) retext(sign, userData.text, look(ink, isWanted));
      userData.lit = isWanted;
      userData.boost = isWanted ? boostFor(sign) : 1;
      fitText(sign, fit);
    });
  const highlight = (post: number | null, span: number | null) => {
    light(postSigns, POST_INK, post);
    light(spanSigns, SPAN_INK, span);
  };

  /** Name signs side by side above every sign, at its hovered size. */
  const placeNames = () => {
    const at = ({ position }: THREE.Sprite) => toScreen(position.x, position.y, position.z);
    const signs = [...postSigns, ...spanSigns];
    const top = max(map(signs, (sign) => at(sign).sy + (sign.userData.base.y * growth(sign, fit) * boostFor(sign)) / 2)) ?? 1;
    const sy = top + NAME_GAP + Math.max(postsName.scale.y, spansName.scale.y) / 2;
    const mid = (at(postSigns[0]).sx + at(spanSigns[0]).sx) / 2;
    postsName.position.copy(fromScreen(mid - NAME_GAP / 2 - postsName.scale.x / 2, sy, 2));
    spansName.position.copy(fromScreen(mid + NAME_GAP / 2 + spansName.scale.x / 2, sy, 2));
  };

  return { group, highlight, placeNames, postsName, sprites: [...postSigns, ...spanSigns, postsName, spansName] };
}
