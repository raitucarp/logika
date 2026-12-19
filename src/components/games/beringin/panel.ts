import * as THREE from "three";
import { map, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import { TEXT } from "./layout";
import type { PanelShape } from "./look";
import { dropObject, label } from "./sprites";
import { addAll } from "@/lib/three-add";

/**
 * The papan tarombo standing beside the banyan: a carved board with a gorga
 * band, a title, a few short lines (the seed's card, the task, the climb)
 * and up to three buttons, stacked, or side by side on a wide, short board
 * when they fit. The whole board scales with the text.
 */

const WOOD = "#8a5a36";
const BOARD = "#ead9b5";

export type ButtonTone = "main" | "plain" | "done";

export interface PanelButton {
  readonly id: string;
  readonly text: string;
  readonly tone?: ButtonTone;
}

export interface PanelContent {
  readonly title: string;
  readonly lines: string[];
  readonly buttons: PanelButton[];
}

interface PanelHeld {
  key: string;
  sprites: THREE.Sprite[];
  buttons: { readonly id: string; readonly sprite: THREE.Sprite }[];
}

export function makePanel(palette: GamePalette, ui: number, shape: PanelShape) {
  const { soga, paper, ink, nila, sage } = palette;
  const { w: width, h: height, base, titleY, lineTop, btnBase, btnStep } = shape;
  const top = base + height;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(width, height, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.set(0, base, -0.06);
  const bands = map([soga, paper, ink], (color, index) => {
    const block = makeBlock(width + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    block.position.set(0, top + 0.02 + index * 0.07, 0);
    return block;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, top + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const mesh = shadowed(new THREE.Mesh(postGeo, postMat));
    mesh.position.set((side * width) / 2, (top + 0.3) / 2, -0.1);
    return mesh;
  });
  group.add(board, ...bands, ...posts);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const buttonLook = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: paper, background: nila, border: ink }))
      .with("done", () => ({ color: paper, background: sage, border: ink }))
      .with("plain", () => ({ color: ink, background: paper, border: soga }))
      .exhaustive();

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: TEXT.title });
    title.position.set(0, top + titleY, 0.1);
    const lines = map(take(panelContent.lines, shape.lines), (text, index) => {
      const sprite = label(text, { color: ink, size: TEXT.line });
      sprite.position.set(0, top - lineTop - index * shape.row, 0.1);
      return sprite;
    });
    const sprites = map(panelContent.buttons, ({ text, tone, id }) => pickable(label(text, { ...buttonLook(tone ?? "main"), size: TEXT.button }), { button: id }));
    const widths = map(sprites, ({ scale }) => scale.x);
    const isInRow = shape.isInRow && sum(widths) + 0.12 * (sprites.length - 1) <= width - 0.2;
    const buttons = map(panelContent.buttons, ({ id }, index) => {
      const sprite = sprites[index];
      const x = isInRow ? sum(widths.slice(0, index)) + 0.12 * index + widths[index] / 2 - (sum(widths) + 0.12 * (sprites.length - 1)) / 2 : 0;
      sprite.position.set(x, base + btnBase + (isInRow ? 0 : (panelContent.buttons.length - 1 - index) * btnStep), 0.12);
      sprite.userData.base = sprite.scale.clone();
      return { id, sprite };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((button) => button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
