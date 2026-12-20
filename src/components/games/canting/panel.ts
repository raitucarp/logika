import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed, baseScaleOf } from "../engine";
import type { GamePalette } from "../engine";
import type { ButtonTone, PanelContent, PanelLine } from "./content-types";
import type { PanelLook } from "./plan";
import { dropObject, label } from "./sprites";
import { addAll } from "@/lib/three-add";

interface Button {
  readonly id: string;
  readonly text: string;
  readonly tone: ButtonTone;
}

interface PlacedButton {
  sprite: THREE.Sprite;
  id: string;
}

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
  const { width, height, pad, size, at, row, buttonStep } = look;
  const group = new THREE.Group();
  group.position.set(at.x, at.y, at.z);
  const board = makeBlock(width, height, 0.1, { color: BOARD, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.05);
  const band = makeBlock(width + 0.12, 0.12, 0.14, { color: soga, halftone: 0.35 }, 0.03);
  band.position.set(0, height, -0.05);
  const legGeometry = new THREE.CylinderGeometry(0.06, 0.07, at.y + height * 0.4, 7);
  const legMaterial = makeRisoMaterial({ color: TEAK });
  const createLeg = (side: number) => {
    const leg = shadowed(new THREE.Mesh(legGeometry, legMaterial));
    leg.position.set((side * (width - 0.3)) / 2, (height * 0.4 - at.y) / 2, -0.14);
    return leg;
  };
  const legs = map([-1, 1], createLeg);
  group.add(board, band, ...legs);
  const held: PanelHeld = { key: "", sprites: [], buttons: [] };

  const tone = (buttonTone: ButtonTone) => {
    const whenMain = () => ({ color: paper, background: nila, border: ink });
    const whenPlain = () => ({ color: ink, background: paper, border: soga });
    return match(buttonTone).with("main", whenMain).with("plain", whenPlain).exhaustive();
  };

  const show = (panelContent: PanelContent) => {
    const key = JSON.stringify(panelContent);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(panelContent.title, { color: paper, background: soga, border: ink, size: size.title });
    title.position.set(0, height - pad - size.title / 2, 0.12);
    const top = height - pad - size.title - 0.14 * (size.line / 0.28);
    const createLine = ({ text, clue }: PanelLine, index: number) => {
      const sprite = label(text, { color: ink, size: size.line });
      sprite.position.set(-width / 2 + pad + sprite.scale.x / 2, top - (index + 0.5) * row, 0.12);
      return clue === undefined ? sprite : pickable(sprite, { kind: "clue", index: clue });
    };
    const lines = map(panelContent.lines, createLine);
    const buttonTop = top - panelContent.lines.length * row - 0.16 * (size.line / 0.28);
    const createButton = (button: Button, index: number) => {
      const { text, id } = button;
      const sprite = pickable(label(text, { ...tone(button.tone), size: size.button }), { kind: "button", id });
      sprite.position.set(0, buttonTop - (index + 0.5) * buttonStep, 0.14);
      return { id, sprite };
    };
    const buttons = map(panelContent.buttons, createButton);
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) => {
    const scaleHoveredButton = (button: PlacedButton) =>
      button.sprite.scale.copy(baseScaleOf(button.sprite)).multiplyScalar(button.id === id ? 1.08 : 1);
    return held.buttons.forEach(scaleHoveredButton);
  };

  /** A button that pulses (the cloth looks ready to dye). */
  const pulse = (id: string | null, elapsed: number) => {
    const pulseButton = (button: PlacedButton) => {
      const { sprite } = button;
      if (button.id !== id) return;
      sprite.scale.copy(baseScaleOf(sprite)).multiplyScalar(1 + 0.05 * Math.sin(elapsed * 5));
    };
    return held.buttons.forEach(pulseButton);
  };

  return { group, show, highlight, pulse };
}

export type Panel = ReturnType<typeof makePanel>;
