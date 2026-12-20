import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeMarker, pickable, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { makeGlyphChip, type ChipLook } from "./glyph";
import { CARD, SIZE } from "./plan-sizes";
import { hitBox, label } from "./sprites";

/**
 * A spelling of the codomain: a strip of dried lontar leaf on the floor mat
 * with its Latin spelling standing on it, and in front of it the reverse
 * entry g(y): a chip with the chosen sign's glyph and name, or "?" while
 * the entry is empty. A pulsing ring marks it picked, hovered or lit.
 */

const LEAF = "#d9b66a";
const VEIN = "#a9823c";

export interface Entry {
  readonly glyph: string | undefined;
  readonly text: string;
  readonly isFilled: boolean;
}

interface CardHeld {
  key: string;
  chip: THREE.Sprite | null;
  textScale: number;
}

const createVein = (z: number) => {
  const block = makeBlock(CARD.width - 0.14, 0.015, 0.04, { color: VEIN, halftone: 0.2 }, 0.01);
  block.position.set(0, 0.06, z);
  return block;
};

export function makeCard(id: string, text: string, ink: string, palette: GamePalette) {
  const { paper, gold, inkSoft, paperDeep } = palette;
  const group = pickable(new THREE.Group(), { card: id });
  const leaf = makeBlock(CARD.width, 0.05, CARD.depth, { color: LEAF, halftone: 0.35 }, 0.05);
  const veins = map([-0.16, 0.16], createVein);
  const spell = label(text, { color: palette.ink, background: paper, border: ink, size: SIZE.spell });
  const ring = makeMarker(gold, 0.6);
  ring.position.y = 0.09;
  ring.visible = false;
  const looks: Record<"filled" | "empty", ChipLook> = {
    filled: { color: paper, background: palette.ink, border: gold },
    empty: { color: inkSoft, background: paperDeep, border: inkSoft },
  };
  const held: CardHeld = { key: "", chip: null, textScale: 1 };
  group.add(leaf, ...veins, spell, ring, hitBox(CARD.width + 0.2, 0.7, CARD.depth + 0.3));
  const chipAt = new THREE.Vector3();

  const setEntry = ({ glyph, text, isFilled }: Entry) => {
    const key = `${glyph}|${text}|${isFilled}`;
    if (key === held.key) return;
    held.key = key;
    if (held.chip) {
      held.chip.removeFromParent();
      held.chip.material.map?.dispose();
      held.chip.material.dispose();
    }
    const chip = makeGlyphChip(glyph, text, SIZE.entry, looks[isFilled ? "filled" : "empty"]);
    chip.renderOrder = 7;
    chip.userData.base = chip.scale.clone();
    chip.scale.multiplyScalar(held.textScale);
    chip.position.copy(chipAt);
    held.chip = chip;
    group.add(chip);
  };

  return {
    id,
    group,
    spell,
    setEntry,
    /** Where the entry chip stands (in the card's frame) and the text scale. */
    placeChip: (at: THREE.Vector3, textScale: number) => {
      chipAt.copy(at);
      held.textScale = textScale;
      held.chip?.position.copy(at);
      held.chip?.scale.copy(baseScaleOf(held.chip)).multiplyScalar(textScale);
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) ring.material.uniforms?.uColor?.value.set(color);
    },
  };
}

export type Card = ReturnType<typeof makeCard>;
