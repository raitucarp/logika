import * as THREE from "three";
import { map, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import type { PanelShape } from "./plan-types";
import { dropObject, label } from "./sprites";
import type { ButtonTone, PanelContent, PanelButton } from "./text";
import { addAll } from "@/lib/three-add";

type Index = 0 | 1 | 2;

interface Button {
  sprite: THREE.Sprite;
  id: string;
}

/**
 * Acil Galuh's order board, standing beside (or in front of) the mill: a
 * plank board under a sasirangan band, the card's title, its definition
 * lines and the answer buttons (stacked, or in one row). The whole board
 * is scaled by the text scale.
 */

const WOOD = "#7a4b2a";
const BOARD = "#efe0bd";

interface PanelHeld {
  key: string;
  sprites: THREE.Sprite[];
  buttons: { readonly id: string; readonly sprite: THREE.Sprite }[];
}

const createWidth = ({ scale }: THREE.Sprite) => scale.x;

export function makePanel(palette: GamePalette, ui: number, shape: PanelShape) {
  const { soga, gold, nila, paper, ink } = palette;
  const { width, height, isInRow } = shape;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(width, height, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.set(0, 0, -0.06);
  const createBand = (color: string, index: Index) => {
    const block = makeBlock(width + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, height + 0.01 + index * 0.07, 0);
    return block;
  };
  const bands = map([soga, gold, nila], createBand);
  const postGeometry = new THREE.CylinderGeometry(0.07, 0.08, height + 0.3, 7);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const createMesh = (side: number) => {
    const mesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
    mesh.position.set((side * width) / 2, (height + 0.3) / 2 - 0.15, -0.1);
    mesh.userData.noFrame = true;
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const look = (tone: ButtonTone) => {
    const whenMain = () => ({ color: paper, background: nila, border: ink });
    const whenPlain = () => ({ color: ink, background: paper, border: soga });
    return match(tone).with("main", whenMain).with("plain", whenPlain).exhaustive();
  };

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: TEXT.title });
    title.position.set(0, height + 0.14, 0.1);
    const createLine = (text: string, index: number) => {
      const sprite = label(text, { color: ink, size: TEXT.line });
      sprite.position.set(0, height - PANEL.pad - PANEL.row / 2 - index * PANEL.row, 0.1);
      return sprite;
    };
    const lines = map(take(panelContent.lines, shape.lines), createLine);
    const createSprite = ({ text, tone, id }: PanelButton) =>
      pickable(label(text, { ...look(tone), size: TEXT.button }), { button: id });
    const sprites = map(panelContent.buttons, createSprite);
    const widths = map(sprites, createWidth);
    const rowWidth = sum(widths) + 0.16 * (sprites.length - 1);
    const base = PANEL.pad * 0.6 + PANEL.button / 2;
    const createButton = ({ id }: PanelButton, index: number) => {
      const sprite = sprites[index];
      const x = isInRow ? sum(widths.slice(0, index)) + 0.16 * index + widths[index] / 2 - rowWidth / 2 : 0;
      sprite.position.set(x, base + (isInRow ? 0 : (panelContent.buttons.length - 1 - index) * PANEL.button), 0.12);
      return { id, sprite };
    };
    const buttons = map(panelContent.buttons, createButton);
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) => {
    const scaleHoveredButton = (button: Button) =>
      button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.1 : 1);
    return held.buttons.forEach(scaleHoveredButton);
  };

  /** Where a button stands (for the hover ring), in the panel's frame. */
  const buttonAt = (id: string) => {
    const hasButtonId = (button: Button) => button.id === id;
    return held.buttons.find(hasButtonId)?.sprite.position.clone() ?? null;
  };

  return { group, show, highlight, buttonAt };
}

export type Panel = ReturnType<typeof makePanel>;
