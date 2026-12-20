import * as THREE from "three";
import { chunk, flatMap, map, sum } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import { deskRows } from "./plan";
import { type Desk } from "./plan-types";
import { dropObject, label } from "./sprites";
import type { ButtonTone, PanelContent, PanelButton } from "./text";
import { addAll } from "@/lib/three-add";

type Index = 0 | 1;

interface Button {
  sprite: THREE.Sprite;
  id: string;
}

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

const createWidth = ({ scale }: THREE.Sprite) => scale.x;

export function makePanel(palette: GamePalette, ui: number, desk: Desk) {
  const { nila, gold, paper, ink, night, soga } = palette;
  const { width, height, buttonRows } = desk;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(width, height, 0.12, { color: BOARD, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.06);
  const createBand = (color: string, index: Index) => {
    const block = makeBlock(width + 0.1, 0.08, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, height + 0.01 + index * 0.08, 0);
    return block;
  };
  const bands = map([nila, gold], createBand);
  const postGeometry = new THREE.CylinderGeometry(0.07, 0.08, height + 0.3, 7);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set((side * width) / 2, (height + 0.3) / 2 - 0.15, -0.1);
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };
  const rows = deskRows(desk);

  const look = (tone: ButtonTone) => {
    const whenMain = () => ({ color: paper, background: nila, border: ink });
    const whenDark = () => ({ color: paper, background: night, border: gold });
    const whenClose = () => ({ color: paper, background: soga, border: ink });
    return match(tone).with("main", whenMain).with("dark", whenDark).with("close", whenClose).exhaustive();
  };

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: nila, border: gold, size: TEXT.title });
    title.position.set(0, height + 0.2, 0.1);
    const createLine = (text: string, index: number) => {
      const sprite = label(text, { color: ink, size: TEXT.line });
      sprite.position.set(0, height - PANEL.pad - PANEL.row / 2 - index * PANEL.row, 0.1);
      return sprite;
    };
    const lines = map(panelContent.lines, createLine);
    const createNote = (text: string, index: number) => {
      const sprite = label(text, { color: paper, size: TEXT.line });
      sprite.position.set(0, rows.foot + PANEL.button + (panelContent.notes.length - 1 - index + 0.5) * PANEL.row, 0.1);
      return sprite;
    };
    const notes = map(panelContent.notes, createNote);
    const perRow = Math.ceil(panelContent.buttons.length / buttonRows);
    const sets = chunk(panelContent.buttons, perRow);
    const createButton = (set: PanelButton[], otherIndex: number) => {
      const createSprite = ({ text, tone, id }: PanelButton) =>
        pickable(label(text, { ...look(tone), size: TEXT.button }), { button: id });
      const sprites = map(set, createSprite);
      const widths = map(sprites, createWidth);
      const rowWidth = sum(widths) + PANEL.gap * (sprites.length - 1);
      const placeButton = ({ id }: PanelButton, index: number) => {
        const sprite = sprites[index];
        const x = sum(widths.slice(0, index)) + PANEL.gap * index + widths[index] / 2 - rowWidth / 2;
        sprite.position.set(x, rows.foot + (sets.length - 1 - otherIndex + 0.5) * PANEL.button, 0.12);
        return { id, sprite };
      };
      return map(set, placeButton);
    };
    const buttons = flatMap(sets, createButton);
    held.sprites = [title, ...lines, ...notes, ...map(buttons, "sprite")];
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
