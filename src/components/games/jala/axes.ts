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
  const { rows, cols, postX, bridgeZ, deckY } = layout;
  const look = (border: string, on: boolean) =>
    on
      ? { color: palette.paper, background: border, border: palette.ink, size: 0.36 }
      : { color: palette.ink, background: palette.paper, border, size: 0.36 };
  const sign = (text: string, border: string) => {
    const s = textSprite(text, look(border, false));
    s.userData.text = text;
    return s;
  };
  const group = new THREE.Group();
  const wood = makeRisoMaterial({ color: WOOD, halftone: 0.4 });
  const pileGeo = new THREE.CylinderGeometry(0.085, 0.1, 1.15, 10);

  const postSigns = map(range(rows), (i) => {
    const pile = shadowed(new THREE.Mesh(pileGeo, wood));
    pile.position.set(postX, 0.12, i);
    const cap = makeBlock(0.26, 0.06, 0.26, { color: POST_INK, halftone: 0.3 }, 0.03);
    cap.position.set(postX, 0.69, i);
    const s = sign(spec.axes[0][i], POST_INK);
    s.position.set(postX, 0.98, i);
    group.add(pile, cap, s);
    return s;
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
  forEach(range(cols + 1), (j) => {
    const pier = shadowed(new THREE.Mesh(pierGeo, wood));
    pier.position.set(j - 0.5, (deckY - 0.5) / 2, bridgeZ);
    group.add(pier);
  });
  group.add(deck);

  const spanSigns = map(range(cols), (j) => {
    const s = sign(spec.axes[1][j], SPAN_INK);
    s.position.set(j, deckY + 0.55, bridgeZ);
    group.add(s);
    return s;
  });

  const postsName = textSprite(fill(labels.postsSign, { name: spec.names[0] }), {
    color: palette.paper,
    background: POST_INK,
    border: palette.ink,
    size: 0.28,
  });
  postsName.position.set(postX, 0.85, rows - 0.1 + 0.45);
  const spansName = textSprite(fill(labels.spansSign, { name: spec.names[1] }), {
    color: palette.paper,
    background: SPAN_INK,
    border: palette.ink,
    size: 0.28,
  });
  spansName.position.set(cols + 0.55, 1.3, bridgeZ);
  group.add(postsName, spansName);

  /** Hover growth that keeps a sign clear of its neighbours (0.71 across and 0.41 up or down on screen). */
  const boostFor = (s: THREE.Sprite) => {
    const k = growth(s, fit);
    const [w, h] = [s.userData.base.x * k, s.userData.base.y * k];
    return clamp(Math.max((2 * (S2H - 0.04) - w) / w, (2 * (S6H - 0.02) - h) / h), 1, BOOST);
  };

  /** The hovered post and span signs turn solid and grow as far as their neighbours allow. */
  const light = (signs: THREE.Sprite[], ink: string, on: number | null) =>
    forEach(signs, (s, i) => {
      const want = i === on;
      if (!!s.userData.lit !== want) retext(s, s.userData.text, look(ink, want));
      s.userData.lit = want;
      s.userData.boost = want ? boostFor(s) : 1;
      fitText(s, fit);
    });
  const highlight = (post: number | null, span: number | null) => {
    light(postSigns, POST_INK, post);
    light(spanSigns, SPAN_INK, span);
  };

  /** Name signs side by side above every sign, at its hovered size. */
  const placeNames = () => {
    const at = (s: THREE.Sprite) => toScreen(s.position.x, s.position.y, s.position.z);
    const signs = [...postSigns, ...spanSigns];
    const top = max(map(signs, (s) => at(s).sy + (s.userData.base.y * growth(s, fit) * boostFor(s)) / 2)) ?? 1;
    const sy = top + NAME_GAP + Math.max(postsName.scale.y, spansName.scale.y) / 2;
    const mid = (at(postSigns[0]).sx + at(spanSigns[0]).sx) / 2;
    postsName.position.copy(fromScreen(mid - NAME_GAP / 2 - postsName.scale.x / 2, sy, 2));
    spansName.position.copy(fromScreen(mid + NAME_GAP / 2 + spansName.scale.x / 2, sy, 2));
  };

  return { group, highlight, placeNames, postsName, sprites: [...postSigns, ...spanSigns, postsName, spansName] };
}
