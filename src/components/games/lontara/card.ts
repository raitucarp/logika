import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { makeGlyphChip, type ChipLook } from "./glyph";
import { CARD, SIZE } from "./plan";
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
  glyph: string | undefined;
  text: string;
  filled: boolean;
}

export function makeCard(id: string, text: string, ink: string, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { card: id });
  const leaf = makeBlock(CARD.w, 0.05, CARD.d, { color: LEAF, halftone: 0.35 }, 0.05);
  const veins = map([-0.16, 0.16], (z) => {
    const v = makeBlock(CARD.w - 0.14, 0.015, 0.04, { color: VEIN, halftone: 0.2 }, 0.01);
    v.position.set(0, 0.06, z);
    return v;
  });
  const spell = label(text, { color: palette.ink, background: palette.paper, border: ink, size: SIZE.spell });
  const ring = makeMarker(palette.gold, 0.6);
  ring.position.y = 0.09;
  ring.visible = false;
  const looks: Record<"filled" | "empty", ChipLook> = {
    filled: { color: palette.paper, background: palette.ink, border: palette.gold },
    empty: { color: palette.inkSoft, background: palette.paperDeep, border: palette.inkSoft },
  };
  const held = { key: "", chip: null as THREE.Sprite | null, k: 1 };
  group.add(leaf, ...veins, spell, ring, hitBox(CARD.w + 0.2, 0.7, CARD.d + 0.3));
  const chipAt = new THREE.Vector3();

  const setEntry = (e: Entry) => {
    const key = `${e.glyph}|${e.text}|${e.filled}`;
    if (key === held.key) return;
    held.key = key;
    if (held.chip) {
      held.chip.removeFromParent();
      held.chip.material.map?.dispose();
      held.chip.material.dispose();
    }
    const chip = makeGlyphChip(e.glyph, e.text, SIZE.entry, looks[e.filled ? "filled" : "empty"]);
    chip.renderOrder = 7;
    chip.userData.base = chip.scale.clone();
    chip.scale.multiplyScalar(held.k);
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
    placeChip: (at: THREE.Vector3, k: number) => {
      chipAt.copy(at);
      held.k = k;
      held.chip?.position.copy(at);
      held.chip?.scale.copy(held.chip.userData.base as THREE.Vector3).multiplyScalar(k);
    },
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) (ring.material as THREE.ShaderMaterial).uniforms?.uColor?.value.set(color);
    },
  };
}

export type Card = ReturnType<typeof makeCard>;
