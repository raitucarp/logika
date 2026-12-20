import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { sized } from "./signs";
import { FACE, TEXT } from "./layout";
import { hitMaterial } from "./tokens";
import type { TileSpecification } from "./types";

/**
 * Spoken-sentence pieces lying on the floor. Name tiles are round wooden
 * plates (a name only points at one thing); predicate tiles are long notched
 * bars whose text shows their empty places, "_ ∈ _" (only they can join
 * names into a statement). Three lontar slots in front of the gong hold the
 * sentence being built.
 */

const LONTAR = "#e8d3a0";

function plate(kind: TileSpecification["kind"], palette: GamePalette) {
  const { soga, paper } = palette;
  if (kind === "name") {
    const disc = shadowed(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.36, 0.1, 22),
        makeRisoMaterial({ color: "#c79a62", halftone: 0.4 })
      )
    );
    disc.position.y = 0.05;
    return [disc];
  }
  const group = new THREE.Group();
  group.rotation.y = FACE;
  const bar = makeBlock(1.3, 0.1, 0.34, { color: soga, halftone: 0.35 }, 0.05);
  const createNotch = (x: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.2), makeRisoMaterial({ color: paper }));
    mesh.position.set(x, 0.11, 0);
    return mesh;
  };
  const notches = [-0.48, 0.48].map(createNotch);
  group.add(bar, ...notches);
  return [group];
}

export function makeTile(tile: TileSpecification, palette: GamePalette) {
  const { paper, ink, soga } = palette;
  const { id, kind } = tile;
  const group = pickable(new THREE.Group(), { tile: id });
  const isPredicate = kind === "pred";
  const label = sized(
    makeTextSprite(tile.text, {
      color: isPredicate ? paper : ink,
      background: isPredicate ? soga : paper,
      border: ink,
      size: TEXT.small,
    }),
    TEXT.small
  );
  // The name lies on the tile itself, so it never covers the tile behind.
  label.position.y = 0.18;
  label.material.depthTest = false;
  label.renderOrder = 8;
  // A flat click volume squared to the screen: it reaches neither the row behind nor the row in front.
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.8), hitMaterial());
  hit.rotation.y = FACE;
  hit.position.y = 0.11;
  group.add(...plate(kind, palette), label, hit);
  return group;
}

export function makeSlots(palette: GamePalette) {
  const createGroup = (index: number) => {
    const group = pickable(new THREE.Group(), { slot: index });
    const leaf = makeBlock(1.8, 0.04, 0.7, { color: LONTAR, halftone: 0.35 }, 0.05);
    leaf.rotation.y = FACE;
    const edge = makeBlock(1.9, 0.02, 0.78, { color: palette.ink, halftone: 0.2 }, 0.05);
    edge.rotation.y = FACE;
    edge.position.y = -0.01;
    // Lower than a tile's click volume, so a tile lying in the slot is what a click finds.
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.7), hitMaterial());
    hit.rotation.y = FACE;
    hit.position.y = 0.05;
    group.add(edge, leaf, hit);
    return group;
  };
  return map([0, 1, 2], createGroup);
}

/** Tile views in spec order; `home` (where an unused tile lies) is set by the layout. */
export function buildTiles(tiles: TileSpecification[], palette: GamePalette) {
  const createTileEntry = (tile: TileSpecification) =>
    [tile.id, { group: makeTile(tile, palette), home: new THREE.Vector3() }] as const;
  return new Map(map(tiles, createTileEntry));
}

export type TileViews = ReturnType<typeof buildTiles>;
