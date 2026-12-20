import * as THREE from "three";
import { clamp, forEach, map, max, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, growth, type TextFit } from "./fit";
import { fill } from "./notation";
import { fromScreen, toScreen, type Layout } from "./layout";
import { retext, textSprite } from "./sprites";
import type { Labels, Specification } from "./types";
import { BOOST, NAME_GAP, SIGN_SPACING_X, SIGN_SPACING_Y, WOOD } from "./axes-helpers";
export const POST_INK = "#b83b2a";
export const SPAN_INK = "#1f5c6e";

export function buildAxes(
  specification: Specification,
  layout: Layout,
  labels: Labels,
  palette: GamePalette,
  fit: TextFit
) {
  const { paper } = palette;
  const { postsSign, spansSign } = labels;
  const { axes, names } = specification;
  const { rows, columns, postX, bridgeZ, deckY } = layout;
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
  const pileGeometry = new THREE.CylinderGeometry(0.085, 0.1, 1.15, 10);
  const createSprite = (index: number) => {
    const pile = shadowed(new THREE.Mesh(pileGeometry, wood));
    pile.position.set(postX, 0.12, index);
    const cap = makeBlock(0.26, 0.06, 0.26, { color: POST_INK, halftone: 0.3 }, 0.03);
    cap.position.set(postX, 0.69, index);
    const sprite = sign(axes[0][index], POST_INK);
    sprite.position.set(postX, 0.98, index);
    group.add(pile, cap, sprite);
    return sprite;
  };

  const postSigns = map(range(rows), createSprite);

  const deckLength = columns + 2.65;
  const deck = makeBlock(deckLength, 0.1, 0.56, { color: "#b0784a", halftone: 0.35 }, 0.04);
  deck.position.set(-2.2 + deckLength / 2, deckY - 0.1, bridgeZ);
  const railGeometry = new THREE.BoxGeometry(deckLength, 0.05, 0.05);
  const addBridgeRail = (railOffset: number) => {
    const rail = shadowed(new THREE.Mesh(railGeometry, wood));
    rail.position.set(-2.2 + deckLength / 2, deckY + 0.22, bridgeZ + railOffset);
    group.add(rail);
  };
  forEach([-0.25, 0.25], addBridgeRail);
  const pierGeometry = new THREE.CylinderGeometry(0.07, 0.08, deckY + 0.5, 8);
  const addBridgePier = (index: number) => {
    const pier = shadowed(new THREE.Mesh(pierGeometry, wood));
    pier.position.set(index - 0.5, (deckY - 0.5) / 2, bridgeZ);
    group.add(pier);
  };
  forEach(range(columns + 1), addBridgePier);
  group.add(deck);
  const createSpanSign = (index: number) => {
    const sprite = sign(axes[1][index], SPAN_INK);
    sprite.position.set(index, deckY + 0.55, bridgeZ);
    group.add(sprite);
    return sprite;
  };

  const spanSigns = map(range(columns), createSpanSign);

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
  spansName.position.set(columns + 0.55, 1.3, bridgeZ);
  group.add(postsName, spansName);

  /** Hover growth that keeps a sign clear of its neighbours (0.71 across and 0.41 up or down on screen). */
  const boostFor = (sprite: THREE.Sprite) => {
    const { userData } = sprite;
    const growthFactor = growth(sprite, fit);
    const [width, height] = [userData.base.x * growthFactor, userData.base.y * growthFactor];
    return clamp(
      Math.max((2 * (SIGN_SPACING_X - 0.04) - width) / width, (2 * (SIGN_SPACING_Y - 0.02) - height) / height),
      1,
      BOOST
    );
  };

  /** The hovered post and span signs turn solid and grow as far as their neighbours allow. */
  const light = (signs: THREE.Sprite[], ink: string, on: number | null) => {
    const lightSign = (sign: THREE.Sprite, index: number) => {
      const { userData } = sign;
      const isWanted = index === on;
      if (!!userData.lit !== isWanted) retext(sign, userData.text, look(ink, isWanted));
      userData.lit = isWanted;
      userData.boost = isWanted ? boostFor(sign) : 1;
      fitText(sign, fit);
    };
    return forEach(signs, lightSign);
  };
  const highlight = (post: number | null, span: number | null) => {
    light(postSigns, POST_INK, post);
    light(spanSigns, SPAN_INK, span);
  };

  /** Name signs side by side above every sign, at its hovered size. */
  const placeNames = () => {
    const at = ({ position }: THREE.Sprite) => toScreen(position.x, position.y, position.z);
    const signs = [...postSigns, ...spanSigns];
    const measureSignTop = (sign: THREE.Sprite) =>
      at(sign).screenY + (sign.userData.base.y * growth(sign, fit) * boostFor(sign)) / 2;
    const top = max(map(signs, measureSignTop)) ?? 1;
    const screenY = top + NAME_GAP + Math.max(postsName.scale.y, spansName.scale.y) / 2;
    const mid = (at(postSigns[0]).screenX + at(spanSigns[0]).screenX) / 2;
    postsName.position.copy(fromScreen(mid - NAME_GAP / 2 - postsName.scale.x / 2, screenY, 2));
    spansName.position.copy(fromScreen(mid + NAME_GAP / 2 + spansName.scale.x / 2, screenY, 2));
  };

  return { group, highlight, placeNames, postsName, sprites: [...postSigns, ...spanSigns, postsName, spansName] };
}
