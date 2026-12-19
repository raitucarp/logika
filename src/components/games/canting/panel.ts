import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import type { ButtonTone, PanelContent } from "./content";
import type { PanelLook } from "./plan";
import { dropObject, label } from "./sprites";
import { addAll } from "@/lib/three-add";

/**
 * The papan pesanan: a teak board on two legs with a parang band on top,
 * the step's title, short lines (left-aligned; clue lines answer the
 * pointer) and the buttons, stacked under them.
 */

const TEAK = "#8a5a36";
const BOARD = "#efe2c4";

interface PanelHeld {
  key: string;
  sprites: THREE.Sprite[];
  buttons: { readonly id: string; readonly sprite: THREE.Sprite }[];
}

export function makePanel(palette: GamePalette, look: PanelLook) {
  const { soga, paper, nila, ink } = palette;
  const { w, h, pad, size, at, row, btnStep } = look;
  const group = new THREE.Group();
  group.position.set(at.x, at.y, at.z);
  const board = makeBlock(w, h, 0.1, { color: BOARD, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.05);
  const band = makeBlock(w + 0.12, 0.12, 0.14, { color: soga, halftone: 0.35 }, 0.03);
  band.position.set(0, h, -0.05);
  const legGeo = new THREE.CylinderGeometry(0.06, 0.07, at.y + h * 0.4, 7);
  const legMat = makeRisoMaterial({ color: TEAK });
  const legs = map([-1, 1], (side) => {
    const leg = shadowed(new THREE.Mesh(legGeo, legMat));
    leg.position.set((side * (w - 0.3)) / 2, (h * 0.4 - at.y) / 2, -0.14);
    return leg;
  });
  group.add(board, band, ...legs);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const tone = (buttonTone: ButtonTone) =>
    match(buttonTone)
      .with("main", () => ({ color: paper, background: nila, border: ink }))
      .with("plain", () => ({ color: ink, background: paper, border: soga }))
      .exhaustive();

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: size.title });
    title.position.set(0, h - pad - size.title / 2, 0.12);
    const top = h - pad - size.title - 0.14 * (size.line / 0.28);
    const lines = map(panelContent.lines, ({ text, clue }, index) => {
      const sprite = label(text, { color: ink, size: size.line });
      sprite.position.set(-w / 2 + pad + sprite.scale.x / 2, top - (index + 0.5) * row, 0.12);
      return clue === undefined ? sprite : pickable(sprite, { kind: "clue", index: clue });
    });
    const btnTop = top - panelContent.lines.length * row - 0.16 * (size.line / 0.28);
    const buttons = map(panelContent.buttons, (button, index) => {
      const { text, id } = button;
      const sprite = pickable(label(text, { ...tone(button.tone), size: size.button }), { kind: "button", id });
      sprite.position.set(0, btnTop - (index + 0.5) * btnStep, 0.14);
      return { id, sprite };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((button) => button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.08 : 1));

  /** A button that pulses (the cloth looks ready to dye). */
  const pulse = (id: string | null, elapsed: number) =>
    held.buttons.forEach((button) => {
      const { sprite } = button;
      if (button.id !== id) return;
      sprite.scale.copy(baseScaleOf(sprite)).multiplyScalar(1 + 0.05 * Math.sin(elapsed * 5));
    });

  return { group, show, highlight, pulse };
}

export type Panel = ReturnType<typeof makePanel>;
