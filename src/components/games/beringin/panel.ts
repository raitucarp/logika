import * as THREE from "three";
import { map, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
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
  id: string;
  text: string;
  tone?: ButtonTone;
}

export interface PanelContent {
  title: string;
  lines: string[];
  buttons: PanelButton[];
}

export function makePanel(palette: GamePalette, ui: number, shape: PanelShape) {
  const { w: width, h: height, base } = shape;
  const top = base + height;
  const group = new THREE.Group();
  group.scale.setScalar(ui);
  const board = makeBlock(width, height, 0.12, { color: BOARD, halftone: 0.35 }, 0.05);
  board.position.set(0, base, -0.06);
  const bands = map([palette.soga, palette.paper, palette.ink], (color, i) => {
    const b = makeBlock(width + 0.1, 0.07, 0.16, { color, halftone: 0.3 }, 0.02);
    b.position.set(0, top + 0.02 + i * 0.07, 0);
    return b;
  });
  const postGeo = new THREE.CylinderGeometry(0.07, 0.08, top + 0.3, 7);
  const postMat = makeRisoMaterial({ color: WOOD });
  const posts = map([-1, 1], (side) => {
    const p = shadowed(new THREE.Mesh(postGeo, postMat));
    p.position.set((side * width) / 2, (top + 0.3) / 2, -0.1);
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
    title.position.set(0, top + shape.titleY, 0.1);
    const lines = map(take(c.lines, shape.lines), (text, i) => {
      const s = label(text, { color: palette.ink, size: TEXT.line });
      s.position.set(0, top - shape.lineTop - i * shape.row, 0.1);
      return s;
    });
    const sprites = map(c.buttons, (b) => pickable(label(b.text, { ...buttonLook(b.tone ?? "main"), size: TEXT.button }), { button: b.id }));
    const widths = map(sprites, (s) => s.scale.x);
    const inRow = shape.inRow && sum(widths) + 0.12 * (sprites.length - 1) <= width - 0.2;
    const buttons = map(c.buttons, (b, i) => {
      const s = sprites[i];
      const x = inRow ? sum(widths.slice(0, i)) + 0.12 * i + widths[i] / 2 - (sum(widths) + 0.12 * (sprites.length - 1)) / 2 : 0;
      s.position.set(x, base + shape.btnBase + (inRow ? 0 : (c.buttons.length - 1 - i) * shape.btnStep), 0.12);
      s.userData.base = s.scale.clone();
      return { id: b.id, sprite: s };
    });
    held.sprites = [title, ...lines, ...map(buttons, "sprite")];
    held.buttons = buttons;
    addAll(group, ...held.sprites);
  };

  /** The hovered button grows a little. */
  const highlight = (id: string | null) =>
    held.buttons.forEach((b) => b.sprite.scale.copy(b.sprite.userData.base as THREE.Vector3).multiplyScalar(b.id === id ? 1.1 : 1));

  return { group, show, highlight };
}

export type Panel = ReturnType<typeof makePanel>;
