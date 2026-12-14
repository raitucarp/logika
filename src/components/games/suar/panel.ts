import * as THREE from "three";
import { chunk, flatMap, map, sum } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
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

export function makePanel(palette: GamePalette, ui: number, desk: Desk) {
  const { w, h } = desk;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(w, h, 0.12, { color: BOARD, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.06);
  const bands = map([palette.nila, palette.gold], (color, i) => {
    const b = makeBlock(w + 0.1, 0.08, 0.16, { color, halftone: 0.3 }, 0.02);
    b.position.set(0, h + 0.01 + i * 0.08, 0);
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, h + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * w) / 2, (h + 0.3) / 2 - 0.15, -0.1);
    return p;
  });
  group.add(board, ...bands, ...posts);
  const held = { key: "", sprites: [] as THREE.Sprite[], buttons: [] as { id: string; sprite: THREE.Sprite }[] };
  const rows = deskRows(desk);

  const look = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
      .with("dark", () => ({ color: palette.paper, background: palette.night, border: palette.gold }))
      .with("close", () => ({ color: palette.paper, background: palette.soga, border: palette.ink }))
      .exhaustive();

  const show = (c: PanelContent) => {
    const key = JSON.stringify(c);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(c.title, { color: palette.paper, background: palette.nila, border: palette.gold, size: TEXT.title });
    title.position.set(0, h + 0.2, 0.1);
    const lines = map(c.lines, (text, i) => {
      const s = label(text, { color: palette.ink, size: TEXT.line });
      s.position.set(0, h - PANEL.pad - PANEL.row / 2 - i * PANEL.row, 0.1);
      return s;
    });
    const notes = map(c.notes, (text, i) => {
      const s = label(text, { color: palette.paper, size: TEXT.line });
      s.position.set(0, rows.foot + PANEL.btn + (c.notes.length - 1 - i + 0.5) * PANEL.row, 0.1);
      return s;
    });
    const perRow = Math.ceil(c.buttons.length / desk.btnRows);
    const sets = chunk(c.buttons, perRow);
    const buttons = flatMap(sets, (set, r) => {
      const sprites = map(set, (b) => pickable(label(b.text, { ...look(b.tone), size: TEXT.button }), { button: b.id }));
      const widths = map(sprites, (s) => s.scale.x);
      const rowW = sum(widths) + PANEL.gap * (sprites.length - 1);
      return map(set, (b, i) => {
        const s = sprites[i];
        const x = sum(widths.slice(0, i)) + PANEL.gap * i + widths[i] / 2 - rowW / 2;
        s.position.set(x, rows.foot + (sets.length - 1 - r + 0.5) * PANEL.btn, 0.12);
        return { id: b.id, sprite: s };
      });
    });
    held.sprites = [title, ...lines, ...notes, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((b) => b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(b.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
