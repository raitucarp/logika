import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { FACE, SLOTS, TEXT, TILE_SPOTS } from "./layout";
import { hitMaterial } from "./tokens";
import type { TileSpec } from "./types";

/**
 * Spoken-sentence pieces lying on the floor. Name tiles are round wooden
 * plates (a name only points at one thing); predicate tiles are long notched
 * bars whose text shows their empty places, "_ ∈ _" (only they can join
 * names into a statement). Three lontar slots in front of the gong hold the
 * sentence being built.
 */

const LONTAR = "#e8d3a0";

function plate(kind: TileSpec["kind"], palette: GamePalette) {
  if (kind === "name") {
    const disc = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.1, 22), makeRisoMaterial({ color: "#c79a62", halftone: 0.4 })));
    disc.position.y = 0.05;
    return [disc];
  }
  const g = new THREE.Group();
  g.rotation.y = FACE;
  const bar = makeBlock(1.3, 0.1, 0.34, { color: palette.soga, halftone: 0.35 }, 0.05);
  const notches = [-0.48, 0.48].map((x) => {
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.2), makeRisoMaterial({ color: palette.paper }));
    n.position.set(x, 0.11, 0);
    return n;
  });
  g.add(bar, ...notches);
  return [g];
}

export function makeTile(tile: TileSpec, palette: GamePalette, ui: number) {
  const group = pickable(new THREE.Group(), { tile: tile.id });
  const pred = tile.kind === "pred";
  const label = makeTextSprite(tile.text, {
    color: pred ? palette.paper : palette.ink,
    background: pred ? palette.soga : palette.paper,
    border: palette.ink,
    size: TEXT.small * ui,
  });
  label.position.y = 0.45;
  label.material.depthTest = false;
  label.renderOrder = 8;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), hitMaterial());
  hit.position.y = 0.4;
  group.add(...plate(tile.kind, palette), label, hit);
  return group;
}

export function makeSlots(palette: GamePalette) {
  return map(SLOTS, (pos, i) => {
    const group = pickable(new THREE.Group(), { slot: i });
    const leaf = makeBlock(1.8, 0.04, 0.7, { color: LONTAR, halftone: 0.35 }, 0.05);
    leaf.rotation.y = FACE;
    const edge = makeBlock(1.9, 0.02, 0.78, { color: palette.ink, halftone: 0.2 }, 0.05);
    edge.rotation.y = FACE;
    edge.position.y = -0.01;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 1.3), hitMaterial());
    hit.position.y = 0.3;
    group.add(edge, leaf, hit);
    group.position.copy(pos);
    return group;
  });
}

export function buildTiles(tiles: TileSpec[], palette: GamePalette, ui: number) {
  const views = new Map(
    map(tiles, (t, i) => {
      const group = makeTile(t, palette, ui);
      const home = (TILE_SPOTS[i] ?? TILE_SPOTS[0]).clone();
      group.position.copy(home);
      return [t.id, { group, home }] as const;
    })
  );
  return views;
}

export type TileViews = ReturnType<typeof buildTiles>;
