import * as THREE from "three";
import { includes, times } from "lodash-es";
import { makeBlock, makeTextSprite, makeToken, TOKEN_KINDS } from "../engine";
import type { GamePalette, TokenKind } from "../engine";

const isTokenKind = (e: string): e is TokenKind => includes(TOKEN_KINDS, e);

/** A number written on a small wooden tile (for crates of numbers). */
function makeNumberTile(text: string, palette: GamePalette) {
  const group = new THREE.Group();
  const tile = makeBlock(0.34, 0.12, 0.34, { color: palette.paper, halftone: 0.2 }, 0.05);
  const numeral = makeTextSprite(text, { size: 0.3, color: palette.ink, background: palette.paper, border: palette.gold });
  numeral.position.y = 0.36;
  group.add(tile, numeral);
  return group;
}

/** One element of a set as an object standing on y = 0. */
export const makeItem = (element: string, palette: GamePalette): THREE.Object3D =>
  isTokenKind(element) ? makeToken(element) : makeNumberTile(element, palette);

/** Columns of the lid grid for `count` items. */
export const gridColumns = (count: number) => (count <= 1 ? 1 : count <= 4 ? 2 : 3);

/** Grid offsets for `count` items on a crate lid or a display shelf. */
const gridOffsets = (count: number, spacing: number): [number, number][] => {
  const cols = gridColumns(count);
  const rows = Math.ceil(count / cols);
  return times(count, (i): [number, number] => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const lastRowCols = row === rows - 1 ? count - row * cols : cols;
    return [(col - (lastRowCols - 1) / 2) * spacing, (row - (rows - 1) / 2) * spacing];
  });
};

/** Items laid out on a lid, in the written order (repeats appear twice). */
export function arrangeItems(items: readonly string[], palette: GamePalette, spacing = 0.36) {
  const group = new THREE.Group();
  const scale = items.length > 4 ? 0.6 : 0.78;
  const offsets = gridOffsets(items.length, items.length > 4 ? spacing * 0.8 : spacing);
  items.forEach((element, i) => {
    const item = makeItem(element, palette);
    item.scale.setScalar(scale);
    item.position.set(offsets[i][0], 0, offsets[i][1]);
    group.add(item);
  });
  return group;
}

/** Items in a single row (for the display shelf in front of a warehouse). */
export function rowOfItems(items: readonly string[], palette: GamePalette, spacing = 0.42) {
  const group = new THREE.Group();
  items.forEach((element, i) => {
    const item = makeItem(element, palette);
    item.scale.setScalar(0.72);
    item.position.x = (i - (items.length - 1) / 2) * spacing;
    group.add(item);
  });
  return group;
}
