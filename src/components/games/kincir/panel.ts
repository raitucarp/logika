import * as THREE from "three";
import { map, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL, TEXT } from "./layout";
import type { PanelShape } from "./plan";
import { dropObject, label } from "./sprites";
import type { ButtonTone, PanelContent } from "./text";
import { addAll } from "@/lib/three-add";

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

export function makePanel(palette: GamePalette, ui: number, shape: PanelShape) {
  const { soga, gold, nila, paper, ink } = palette;
  const { w, h, isInRow } = shape;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(w, h, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.set(0, 0, -0.06);
  const bands = map([soga, gold, nila], (color, index) => {
    const block = makeBlock(w + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, h + 0.01 + index * 0.07, 0);
    return block;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, h + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, postMat));
    mesh.position.set((side * w) / 2, (h + 0.3) / 2 - 0.15, -0.1);
    mesh.userData.noFrame = true;
    return mesh;
  });
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const look = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: paper, background: nila, border: ink }))
      .with("plain", () => ({ color: ink, background: paper, border: soga }))
      .exhaustive();

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: TEXT.title });
    title.position.set(0, h + 0.14, 0.1);
    const lines = map(take(panelContent.lines, shape.lines), (text, index) => {
      const sprite = label(text, { color: ink, size: TEXT.line });
      sprite.position.set(0, h - PANEL.pad - PANEL.row / 2 - index * PANEL.row, 0.1);
      return sprite;
    });
    const sprites = map(panelContent.buttons, ({ text, tone, id }) => pickable(label(text, { ...look(tone), size: TEXT.button }), { button: id }));
    const widths = map(sprites, ({ scale }) => scale.x);
    const rowW = sum(widths) + 0.16 * (sprites.length - 1);
    const base = PANEL.pad * 0.6 + PANEL.btn / 2;
    const buttons = map(panelContent.buttons, ({ id }, index) => {
      const sprite = sprites[index];
      const x = isInRow ? sum(widths.slice(0, index)) + 0.16 * index + widths[index] / 2 - rowW / 2 : 0;
      sprite.position.set(x, base + (isInRow ? 0 : (panelContent.buttons.length - 1 - index) * PANEL.btn), 0.12);
      return { id, sprite };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((button) => button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.1 : 1));

  /** Where a button stands (for the hover ring), in the panel's frame. */
  const buttonAt = (id: string) => held.buttons.find((button) => button.id === id)?.sprite.position.clone() ?? null;

  return { group, show, highlight, buttonAt };
}

export type Panel = ReturnType<typeof makePanel>;
