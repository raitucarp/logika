import * as THREE from "three";
import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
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

interface PanelHeld {
  key: string;
  sprites: THREE.Sprite[];
  buttons: { readonly id: string; readonly sprite: THREE.Sprite }[];
}

export function makePanel(palette: GamePalette, ui: number, shape: BoardShape) {
  const { soga, gold, nila, ink, paper } = palette;
  const { w, h, perRow } = shape;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(w, h, 0.12, { color: SLATE, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.06);
  const frame = makeBlock(w + 0.14, h + 0.14, 0.08, { color: "#7a5a32", halftone: 0.3 }, 0.04);
  frame.position.set(0, -0.07, -0.12);
  const bands = map([soga, gold, nila], (color, index) => {
    const block = makeBlock(w + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, h + 0.08 + index * 0.07, 0);
    return block;
  });
  const postGeo = new THREE.CylinderGeometry(0.06, 0.07, h + 0.45, 7);
  const postMat = makeRisoMaterial({ color: BAMBOO });
  const posts = map([-1, 1], (side) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, postMat));
    mesh.position.set((side * (w + 0.1)) / 2, (h + 0.45) / 2 - 0.3, -0.14);
    return mesh;
  });
  group.add(board, frame, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const look = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: ink, background: paper, border: gold }))
      .with("plain", () => ({ color: paper, background: nila, border: paper }))
      .exhaustive();

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: TEXT.title });
    title.position.set(0, h + 0.2, 0.1);
    const lines = map(take(panelContent.lines, shape.lines), (text, index) => {
      const hasStatus = panelContent.hasStatus && index === panelContent.lines.length - 1;
      const sprite = label(text, { color: hasStatus ? "#f2dc9a" : paper, size: TEXT.line });
      sprite.position.set(0, h - PANEL.pad - PANEL.row / 2 - index * PANEL.row, 0.1);
      return sprite;
    });
    const sprites = map(panelContent.buttons, ({ text, tone, id }) => pickable(label(text, { ...look(tone), size: TEXT.button }), { button: id }));
    const grid = buttonGrid(map(sprites, ({ scale }) => scale.x), perRow);
    const rows = (grid[grid.length - 1]?.row ?? 0) + 1;
    const buttons = map(grid, (entry) => {
      const { i, row } = entry;
      const sprite = sprites[i];
      sprite.position.set(entry.x, PANEL.pad * 0.6 + PANEL.btn / 2 + (rows - 1 - row) * PANEL.btn, 0.12);
      return { id: panelContent.buttons[i]?.id ?? "", sprite };
    });
    held.sprites = [title, ...lines, ...sprites];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((button) => button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
