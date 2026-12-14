import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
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

export function makePanel(palette: GamePalette, look: PanelLook) {
  const { w, h, pad, size } = look;
  const group = new THREE.Group();
  group.position.set(look.at.x, look.at.y, look.at.z);
  const board = makeBlock(w, h, 0.1, { color: BOARD, halftone: 0.3 }, 0.05);
  board.position.set(0, 0, -0.05);
  const band = makeBlock(w + 0.12, 0.12, 0.14, { color: palette.soga, halftone: 0.35 }, 0.03);
  band.position.set(0, h, -0.05);
  const legGeo = new THREE.CylinderGeometry(0.06, 0.07, look.at.y + h * 0.4, 7);
  const legMat = makeRisoMaterial({ color: TEAK });
  const legs = map([-1, 1], (side) => {
    const leg = shadowed(new THREE.Mesh(legGeo, legMat));
    leg.position.set((side * (w - 0.3)) / 2, (h * 0.4 - look.at.y) / 2, -0.14);
    return leg;
  });
  group.add(board, band, ...legs);
  const held = { key: "", sprites: [] as THREE.Sprite[], buttons: [] as { id: string; sprite: THREE.Sprite }[] };

  const tone = (t: ButtonTone) =>
    match(t)
      .with("main", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
      .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.soga }))
      .exhaustive();

  const show = (c: PanelContent) => {
    const key = JSON.stringify(c);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(c.title, { color: palette.paper, background: palette.soga, border: palette.ink, size: size.title });
    title.position.set(0, h - pad - size.title / 2, 0.12);
    const top = h - pad - size.title - 0.14 * (size.line / 0.28);
    const lines = map(c.lines, (line, i) => {
      const s = label(line.text, { color: palette.ink, size: size.line });
      s.position.set(-w / 2 + pad + s.scale.x / 2, top - (i + 0.5) * look.row, 0.12);
      return line.clue === undefined ? s : pickable(s, { kind: "clue", index: line.clue });
    });
    const btnTop = top - c.lines.length * look.row - 0.16 * (size.line / 0.28);
    const buttons = map(c.buttons, (b, i) => {
      const s = pickable(label(b.text, { ...tone(b.tone), size: size.button }), { kind: "button", id: b.id });
      s.position.set(0, btnTop - (i + 0.5) * look.btnStep, 0.14);
      return { id: b.id, sprite: s };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((b) => b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(b.id === id ? 1.08 : 1));

  /** A button that pulses (the cloth looks ready to dye). */
  const pulse = (id: string | null, elapsed: number) =>
    held.buttons.forEach((b) => {
      if (b.id !== id) return;
      b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(1 + 0.05 * Math.sin(elapsed * 5));
    });

  return { group, show, highlight, pulse };
}

export type Panel = ReturnType<typeof makePanel>;
