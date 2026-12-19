import * as THREE from "three";
import { chunk, flatMap, map, sum } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import { deskRows, type Desk } from "./plan";
import { dropObject, label } from "./sprites";
import type { ButtonTone, PanelContent } from "./text";
import { addAll } from "@/lib/three-add";

/**
 * Pak Darwis's watch desk, standing on its jetty: a paper board under a
 * band of nila and gold, the book's title, the rule lines (rule nights),
 * and at the foot either tonight's message with the close button (while
 * the book is edited) or the lamp's answers and "keep dark". The book
 * grid itself is added by book.ts. The desk is scaled by the text scale.
 */

const WOOD = "#6b4428";
export const BOARD = "#f1e6c8";

interface PanelHeld {
  key: string;
  sprites: THREE.Sprite[];
  buttons: { readonly id: string; readonly sprite: THREE.Sprite }[];
}

export function makePanel(palette: GamePalette, ui: number, desk: Desk) {
  const { nila, gold, paper, ink, night, soga } = palette;
  const { w, h, btnRows } = desk;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(w, h, 0.12, { color: BOARD, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.06);
  const bands = map([nila, gold], (color, index) => {
    const block = makeBlock(w + 0.1, 0.08, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, h + 0.01 + index * 0.08, 0);
    return block;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, h + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, postMat));
    mesh.position.set((side * w) / 2, (h + 0.3) / 2 - 0.15, -0.1);
    return mesh;
  });
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };
  const rows = deskRows(desk);

  const look = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: paper, background: nila, border: ink }))
      .with("dark", () => ({ color: paper, background: night, border: gold }))
      .with("close", () => ({ color: paper, background: soga, border: ink }))
      .exhaustive();

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: nila, border: gold, size: TEXT.title });
    title.position.set(0, h + 0.2, 0.1);
    const lines = map(panelContent.lines, (text, index) => {
      const sprite = label(text, { color: ink, size: TEXT.line });
      sprite.position.set(0, h - PANEL.pad - PANEL.row / 2 - index * PANEL.row, 0.1);
      return sprite;
    });
    const notes = map(panelContent.notes, (text, index) => {
      const sprite = label(text, { color: paper, size: TEXT.line });
      sprite.position.set(0, rows.foot + PANEL.btn + (panelContent.notes.length - 1 - index + 0.5) * PANEL.row, 0.1);
      return sprite;
    });
    const perRow = Math.ceil(panelContent.buttons.length / btnRows);
    const sets = chunk(panelContent.buttons, perRow);
    const buttons = flatMap(sets, (set, r) => {
      const sprites = map(set, ({ text, tone, id }) => pickable(label(text, { ...look(tone), size: TEXT.button }), { button: id }));
      const widths = map(sprites, ({ scale }) => scale.x);
      const rowW = sum(widths) + PANEL.gap * (sprites.length - 1);
      return map(set, ({ id }, index) => {
        const sprite = sprites[index];
        const x = sum(widths.slice(0, index)) + PANEL.gap * index + widths[index] / 2 - rowW / 2;
        sprite.position.set(x, rows.foot + (sets.length - 1 - r + 0.5) * PANEL.btn, 0.12);
        return { id, sprite };
      });
    });
    held.sprites = [title, ...lines, ...notes, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((button) => button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
