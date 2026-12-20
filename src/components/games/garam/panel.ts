import * as THREE from "three";
import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import { buttonGrid, type BoardShape } from "./plan-board";
import { dropObject, label } from "./sprites";
import type { ButtonTone, PanelContent, PanelButton } from "./text";
import { addAll } from "@/lib/three-add";

type Index = 0 | 1 | 2;

interface Entry {
  index: number;
  row: number;
  x: number;
  rowWidth: number;
}

interface Button {
  sprite: THREE.Sprite;
  id: string;
}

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

const readSpriteX = ({ scale }: THREE.Sprite) => scale.x;

export function makePanel(palette: GamePalette, ui: number, shape: BoardShape) {
  const { soga, gold, nila, ink, paper } = palette;
  const { width, height, perRow } = shape;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(width, height, 0.12, { color: SLATE, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.06);
  const frame = makeBlock(width + 0.14, height + 0.14, 0.08, { color: "#7a5a32", halftone: 0.3 }, 0.04);
  frame.position.set(0, -0.07, -0.12);
  const createBand = (color: string, index: Index) => {
    const block = makeBlock(width + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, height + 0.08 + index * 0.07, 0);
    return block;
  };
  const bands = map([soga, gold, nila], createBand);
  const postGeometry = new THREE.CylinderGeometry(0.06, 0.07, height + 0.45, 7);
  const postMaterial = makeRisoMaterial({ color: BAMBOO });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set((side * (width + 0.1)) / 2, (height + 0.45) / 2 - 0.3, -0.14);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  group.add(board, frame, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const look = (tone: ButtonTone) => {
    const whenMain = () => ({ color: ink, background: paper, border: gold });
    const whenPlain = () => ({ color: paper, background: nila, border: paper });
    return match(tone).with("main", whenMain).with("plain", whenPlain).exhaustive();
  };

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: TEXT.title });
    title.position.set(0, height + 0.2, 0.1);
    const createLine = (text: string, index: number) => {
      const hasStatus = panelContent.hasStatus && index === panelContent.lines.length - 1;
      const sprite = label(text, { color: hasStatus ? "#f2dc9a" : paper, size: TEXT.line });
      sprite.position.set(0, height - PANEL.pad - PANEL.row / 2 - index * PANEL.row, 0.1);
      return sprite;
    };
    const lines = map(take(panelContent.lines, shape.lines), createLine);
    const createSprite = ({ text, tone, id }: PanelButton) =>
      pickable(label(text, { ...look(tone), size: TEXT.button }), { button: id });
    const sprites = map(panelContent.buttons, createSprite);
    const grid = buttonGrid(map(sprites, readSpriteX), perRow);
    const rows = (grid[grid.length - 1]?.row ?? 0) + 1;
    const createButton = (entry: Entry) => {
      const { index, row } = entry;
      const sprite = sprites[index];
      sprite.position.set(entry.x, PANEL.pad * 0.6 + PANEL.button / 2 + (rows - 1 - row) * PANEL.button, 0.12);
      return { id: panelContent.buttons[index]?.id ?? "", sprite };
    };
    const buttons = map(grid, createButton);
    held.sprites = [title, ...lines, ...sprites];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) => {
    const scaleHoveredButton = (button: Button) =>
      button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.1 : 1);
    return held.buttons.forEach(scaleHoveredButton);
  };

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
