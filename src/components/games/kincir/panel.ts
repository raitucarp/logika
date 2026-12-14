import * as THREE from "three";
import { map, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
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

export function makePanel(palette: GamePalette, ui: number, shape: PanelShape) {
  const { w, h } = shape;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(w, h, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.set(0, 0, -0.06);
  const bands = map([palette.soga, palette.gold, palette.nila], (color, i) => {
    const b = makeBlock(w + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    b.position.set(0, h + 0.01 + i * 0.07, 0);
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, h + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * w) / 2, (h + 0.3) / 2 - 0.15, -0.1);
    p.userData.noFrame = true;
    return p;
  });
  group.add(board, ...bands, ...posts);
  const held = { key: "", sprites: [] as THREE.Sprite[], buttons: [] as { id: string; sprite: THREE.Sprite }[] };

  const look = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
      .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.soga }))
      .exhaustive();

  const show = (c: PanelContent) => {
    const key = JSON.stringify(c);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(c.title, { color: palette.paper, background: palette.soga, border: palette.ink, size: TEXT.title });
    title.position.set(0, h + 0.14, 0.1);
    const lines = map(take(c.lines, shape.lines), (text, i) => {
      const s = label(text, { color: palette.ink, size: TEXT.line });
      s.position.set(0, h - PANEL.pad - PANEL.row / 2 - i * PANEL.row, 0.1);
      return s;
    });
    const sprites = map(c.buttons, (b) => pickable(label(b.text, { ...look(b.tone), size: TEXT.button }), { button: b.id }));
    const widths = map(sprites, (s) => s.scale.x);
    const rowW = sum(widths) + 0.16 * (sprites.length - 1);
    const base = PANEL.pad * 0.6 + PANEL.btn / 2;
    const buttons = map(c.buttons, (b, i) => {
      const s = sprites[i];
      const x = shape.inRow ? sum(widths.slice(0, i)) + 0.16 * i + widths[i] / 2 - rowW / 2 : 0;
      s.position.set(x, base + (shape.inRow ? 0 : (c.buttons.length - 1 - i) * PANEL.btn), 0.12);
      return { id: b.id, sprite: s };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((b) => b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(b.id === id ? 1.1 : 1));

  /** Where a button stands (for the hover ring), in the panel's frame. */
  const buttonAt = (id: string) => held.buttons.find((b) => b.id === id)?.sprite.position.clone() ?? null;

  return { group, show, highlight, buttonAt };
}

export type Panel = ReturnType<typeof makePanel>;
