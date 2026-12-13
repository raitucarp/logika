import * as THREE from "three";
import { makeBeamMaterial, makeBlock, makeRisoMaterial, makeTextSprite, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { SourceSpec } from "./types";
import type { SpringStyle } from "./water";

/** A spring shrine: stone basin with a rippling pool, light beam, name tag, and optional sluice gate. */
export interface Shrine {
  group: THREE.Group;
  tag: THREE.Sprite;
  setOpen: (open: boolean) => void;
}

export function makeShrine(source: SourceSpec, style: SpringStyle, palette: GamePalette): Shrine {
  const group = pickable(new THREE.Group(), { spring: source.id });
  const basin = makeBlock(0.62, 0.16, 0.62, { color: source.fixed ? palette.inkSoft : palette.paper, halftone: 0.45 }, 0.12);
  const glyph = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.3, style.sides, 1, style.turn),
    makeRisoMaterial({ color: style.color, halftone: 0.2 })
  );
  glyph.rotation.x = -Math.PI / 2;
  glyph.position.y = 0.25;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), makeWaterMaterial(style.color, palette.water, 1));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.24;
  const spout = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.3, 8), makeRisoMaterial({ color: style.color })));
  spout.position.y = 0.3;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.6, 16, 1, true), makeBeamMaterial(style.color));
  beam.position.y = 1.05;
  beam.raycast = () => undefined;
  const tag = makeTextSprite(source.name, { color: palette.paper, background: style.color, border: palette.ink, size: 0.36 });
  tag.position.y = 1.0;
  // The name floats over the tiles behind the spring; clicks there belong to those tiles.
  tag.raycast = () => undefined;
  const gate = makeBlock(0.08, 0.34, 0.7, { color: palette.clay, halftone: 0.4 }, 0.03);
  gate.position.set(0.34, 0.02, 0);
  gate.visible = !!source.gate;
  group.add(basin, glyph, pool, spout, beam, tag, gate);

  const setOpen = (open: boolean) => {
    beam.visible = open;
    spout.visible = open;
    pool.visible = open;
    gate.position.y = open ? 0.36 : 0.02;
    tag.material.opacity = open ? 1 : 0.55;
  };
  return { group, tag, setOpen };
}

/** Low stone pedestal where springs wait before they are placed. */
export const makePedestal = (palette: GamePalette) =>
  makeBlock(0.78, 0.12, 0.78, { color: palette.paperDeep, halftone: 0.4 }, 0.14);

/** Kentongan post that releases the water when struck. */
export function makeFlowButton(label: string, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { action: "flow" });
  const base = makeBlock(0.8, 0.2, 0.8, { color: palette.inkSoft, halftone: 0.4 }, 0.15);
  const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.8, 10), makeRisoMaterial({ color: palette.clay })));
  post.position.y = 0.6;
  const cap = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 4), makeRisoMaterial({ color: palette.soga })));
  cap.position.y = 1.1;
  cap.rotation.y = Math.PI / 4;
  const tag = makeTextSprite(label, { color: palette.paper, background: palette.nila, border: palette.ink, size: 0.34 });
  tag.position.y = 1.5;
  group.add(base, post, cap, tag);
  return { group, tag };
}
