import * as THREE from "three";
import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import { buttonGrid, type BoardShape } from "./plan-board";
import { dropObject, label } from "./sprites";
import type { ButtonTone, PanelContent } from "./text";
import { addAll } from "@/lib/three-add";

/**
 * Nurul's tally board, standing beside (or in front of) the field: a
 * slate on two bamboo posts under a batik band, the round's title, its
 * lines and status, and the buttons (lane systems, answers, undo, hint).
 * The whole board is scaled by the text scale.
 */

const SLATE = "#2f3a3a";
const BAMBOO = "#b8a05a";

export function makePanel(palette: GamePalette, ui: number, shape: BoardShape) {
  const { w, h } = shape;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(w, h, 0.12, { color: SLATE, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.06);
  const frame = makeBlock(w + 0.14, h + 0.14, 0.08, { color: "#7a5a32", halftone: 0.3 }, 0.04);
  frame.position.set(0, -0.07, -0.12);
  const bands = map([palette.soga, palette.gold, palette.nila], (color, i) => {
    const b = makeBlock(w + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    b.position.set(0, h + 0.08 + i * 0.07, 0);
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.06, 0.07, h + 0.45, 7);
  const postMat = makeRisoMaterial({ color: BAMBOO });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * (w + 0.1)) / 2, (h + 0.45) / 2 - 0.3, -0.14);
    return p;
  });
  group.add(board, frame, ...bands, ...posts);
  const held = { key: "", sprites: [] as THREE.Sprite[], buttons: [] as { id: string; sprite: THREE.Sprite }[] };

  const look = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: palette.ink, background: palette.paper, border: palette.gold }))
      .with("plain", () => ({ color: palette.paper, background: palette.nila, border: palette.paper }))
      .exhaustive();

  const show = (c: PanelContent) => {
    const key = JSON.stringify(c);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(c.title, { color: palette.paper, background: palette.soga, border: palette.ink, size: TEXT.title });
    title.position.set(0, h + 0.2, 0.1);
    const lines = map(take(c.lines, shape.lines), (text, i) => {
      const status = c.status && i === c.lines.length - 1;
      const s = label(text, { color: status ? "#f2dc9a" : palette.paper, size: TEXT.line });
      s.position.set(0, h - PANEL.pad - PANEL.row / 2 - i * PANEL.row, 0.1);
      return s;
    });
    const sprites = map(c.buttons, (b) => pickable(label(b.text, { ...look(b.tone), size: TEXT.button }), { button: b.id }));
    const grid = buttonGrid(map(sprites, (s) => s.scale.x), shape.perRow);
    const rows = (grid[grid.length - 1]?.row ?? 0) + 1;
    const buttons = map(grid, (g) => {
      const s = sprites[g.i];
      s.position.set(g.x, PANEL.pad * 0.6 + PANEL.btn / 2 + (rows - 1 - g.row) * PANEL.btn, 0.12);
      return { id: c.buttons[g.i]?.id ?? "", sprite: s };
    });
    held.sprites = [title, ...lines, ...sprites];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((b) => b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(b.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
