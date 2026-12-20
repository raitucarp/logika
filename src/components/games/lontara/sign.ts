import * as THREE from "three";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { hasGlyph, makeGlyphTile } from "./glyph";
import { GLYPH, SIZE, STAND } from "./plan-sizes";
import { hitBox, label } from "./sprites";

/**
 * A sign on Puang Sitti's rack (an element of the domain): a carved stand
 * holding the sign's tile, its name above (signs drawn as glyphs), and a
 * pulsing ring at its foot when it is picked, hovered, or lit by a test.
 * The tile lifts a little while picked and hops when a token comes home.
 */

const WOOD = "#7a4b2a";

export function makeSign(id: string, name: string, glyph: string | undefined, ink: string, palette: GamePalette) {
  const { paper, gold } = palette;
  const group = pickable(new THREE.Group(), { sign: id });
  const body = new THREE.Group();
  const stand = makeBlock(0.66, STAND, 0.44, { color: WOOD, halftone: 0.4 }, 0.05);
  const band = makeBlock(0.7, 0.06, 0.48, { color: ink, halftone: 0.2 }, 0.02);
  band.position.y = STAND - 0.1;
  const tile = makeGlyphTile(glyph, name, GLYPH, { paper, ink: palette.ink, frame: ink });
  const tag = hasGlyph(glyph)
    ? label(name, { color: palette.ink, background: paper, border: ink, size: SIZE.name })
    : null;
  body.add(stand, band, tile);
  const ring = makeMarker(gold, 0.55);
  ring.position.y = 0.03;
  ring.visible = false;
  group.add(body, ring, hitBox(0.95, STAND + GLYPH + 0.3, 0.8));
  if (tag) group.add(tag);
  const life = { hop: 9, lift: 0 };

  return {
    id,
    group,
    tile,
    tag,
    /** Ring colour, or null to hide it. */
    setRing: (color: string | null) => {
      ring.visible = color !== null;
      if (color) ring.material.uniforms?.uColor?.value.set(color);
    },
    hop: () => (life.hop = 0),
    pose: (isPicked: boolean, glyphY: number, deltaSeconds: number, elapsed: number) => {
      life.hop += deltaSeconds;
      life.lift += ((isPicked ? 0.14 : 0) - life.lift) * (1 - Math.exp(-deltaSeconds * 12));
      const hop = Math.sin(Math.min(life.hop * 8, Math.PI)) * 0.18 * Math.exp(-life.hop * 2);
      tile.position.y = glyphY + life.lift + hop + Math.sin(elapsed * 1.6 + id.length) * 0.015;
    },
  };
}

export type Sign = ReturnType<typeof makeSign>;
