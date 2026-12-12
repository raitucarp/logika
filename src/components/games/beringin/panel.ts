import * as THREE from "three";
import { map, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { PANEL_H, PANEL_W, TEXT } from "./layout";
import { dropObject, label } from "./sprites";

/**
 * The papan tarombo standing beside the banyan: a carved board with a gorga
 * band, a title, up to five short lines (the seed's card, the task, the
 * climb) and up to three wide buttons. The whole board scales with the text.
 */

const WOOD = "#8a5a36";
const BOARD = "#ead9b5";
const ROW = 0.43;
const BASE = 0.3;
const TOP = BASE + PANEL_H;
const MAX_LINES = 6;

export type ButtonTone = "main" | "plain" | "done";

export interface PanelButton {
  id: string;
  text: string;
  tone?: ButtonTone;
}

export interface PanelContent {
  title: string;
  lines: string[];
  buttons: PanelButton[];
}

export function makePanel(palette: GamePalette, ui: number) {
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(PANEL_W, PANEL_H, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.set(0, BASE, -0.06);
  const bands = map([palette.soga, palette.paper, palette.ink], (color, i) => {
    const b = makeBlock(PANEL_W + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    b.position.set(0, TOP + 0.02 + i * 0.07, 0);
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, TOP + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * PANEL_W) / 2, (TOP + 0.3) / 2, -0.1);
    return p;
  });
  group.add(board, ...bands, ...posts);
  const held = { key: "", sprites: [] as THREE.Sprite[], buttons: [] as { id: string; sprite: THREE.Sprite }[] };

  const buttonLook = (tone: ButtonTone) =>
    match(tone)
      .with("main", () => ({ color: palette.paper, background: palette.nila, border: palette.ink }))
      .with("done", () => ({ color: palette.paper, background: palette.sage, border: palette.ink }))
      .with("plain", () => ({ color: palette.ink, background: palette.paper, border: palette.soga }))
      .exhaustive();

  const show = (c: PanelContent) => {
    const key = JSON.stringify(c);
    if (key === held.key) return;
    held.key = key;
    held.sprites.forEach(dropObject);
    const title = label(c.title, { color: palette.paper, background: palette.soga, border: palette.ink, size: TEXT.title });
    title.position.set(0, TOP + 0.42, 0.1);
    const lines = map(take(c.lines, MAX_LINES), (text, i) => {
      const s = label(text, { color: palette.ink, size: TEXT.line });
      s.position.set(0, TOP - 0.38 - i * ROW, 0.1);
      return s;
    });
    const buttons = map(c.buttons, (b, i) => {
      const s = pickable(label(b.text, { ...buttonLook(b.tone ?? "main"), size: TEXT.button }), { button: b.id });
      s.position.set(0, BASE + 0.36 + (c.buttons.length - 1 - i) * 0.52, 0.12);
      s.userData.base = s.scale.clone();
      return { id: b.id, sprite: s };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    group.add(...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((b) => b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(b.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
