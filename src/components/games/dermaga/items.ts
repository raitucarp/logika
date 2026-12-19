import * as THREE from "three";
import { includes, times } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeToken, TOKEN_KINDS } from "../engine";
import type { GamePalette, TokenKind } from "../engine";

const isTokenKind = (e: string): e is TokenKind => includes(TOKEN_KINDS, e);

/** A small wooden tile for one number of a crate of numbers (the crate writes the numbers above it). */
const makeNumberTile = ({ paper }: GamePalette) => makeBlock(0.34, 0.12, 0.34, { color: paper, halftone: 0.2 }, 0.05);

/** One element of a set as an object standing on y = 0. */
export const makeItem = (element: string, palette: GamePalette): THREE.Object3D =>
  isTokenKind(element) ? makeToken(element) : makeNumberTile(palette);

/** Columns of the lid grid for `count` items. */
export const gridColumns = (count: number) => match(count)
  .when(() => count <= 1, () => 1)
  .when(() => count <= 4, () => 2)
  .otherwise(() => 3);

/** Grid offsets for `count` items on a crate lid or a display shelf. */
const gridOffsets = (count: number, spacing: number): [number, number][] => {
  const cols = gridColumns(count);
  const rows = Math.ceil(count / cols);
  return times(count, (index): [number, number] => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const lastRowCols = row === rows - 1 ? count - row * cols : cols;
    return [(col - (lastRowCols - 1) / 2) * spacing, (row - (rows - 1) / 2) * spacing];
  });
};

/** Items laid out on a lid, in the written order (repeats appear twice). */
export function arrangeItems(items: readonly string[], palette: GamePalette, spacing = 0.36) {
  const group = new THREE.Group();
  const scale = items.length > 4 ? 0.6 : 0.78;
  const offsets = gridOffsets(items.length, items.length > 4 ? spacing * 0.8 : spacing);
  items.forEach((element, index) => {
    const item = makeItem(element, palette);
    item.scale.setScalar(scale);
    item.position.set(offsets[index][0], 0, offsets[index][1]);
    group.add(item);
  });
  return group;
}

/** Items in a single row (for the display shelf in front of a warehouse). */
export function rowOfItems(items: readonly string[], palette: GamePalette, spacing = 0.42) {
  const group = new THREE.Group();
  items.forEach((element, index) => {
    const item = makeItem(element, palette);
    item.scale.setScalar(0.72);
    item.position.x = (index - (items.length - 1) / 2) * spacing;
    group.add(item);
  });
  return group;
}
