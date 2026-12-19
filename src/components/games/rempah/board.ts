import * as THREE from "three";
import { flatMap, forEach, map, max, sum, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import { makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { fromScreen } from "./frame";
import { PANEL_Y, TEXT } from "./layout";

/**
 * A floating parchment panel beside the sea: rows of camera-facing signs laid
 * out in screen space from the panel's top-left corner, on a rounded paper
 * backdrop sized to its content. Signs with `data` are clickable (and
 * explain themselves on hover).
 */

export type Tone = "head" | "line" | "done" | "bad" | "button" | "muted";

export interface Cell {
  readonly text: string;
  readonly tone: Tone;
  readonly data?: Record<string, unknown>;
}

export type Row = Cell[];

const disposeSprite = (sprite: THREE.Sprite) => {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
};

/** Rounded paper rectangle of w × h world units. */
function makeBackdrop(width: number, height: number, palette: GamePalette) {
  const { paperDeep, ink } = palette;
  const px = 90;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(8, Math.ceil(width * px));
  canvas.height = Math.max(8, Math.ceil(height * px));
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = paperDeep;
    context.strokeStyle = ink;
    context.lineWidth = 5;
    context.beginPath();
    context.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 22);
    context.fill();
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.94, depthTest: false, depthWrite: false }));
  sprite.scale.set(width, height, 1);
  sprite.renderOrder = 6;
  return sprite;
}

interface BoardState { ui: number; isShown: boolean; sx: number; sy: number; key: string; rows: THREE.Sprite[][]; backdrop: THREE.Sprite | null; w: number; h: number }

export function createBoard(root: THREE.Group, palette: GamePalette) {
  const { paper, nila, ink, inkSoft, sage, soga, gold } = palette;
  const group = new THREE.Group();
  root.add(group);
  const st: BoardState = { ui: 1, isShown: true, sx: 0, sy: 0, key: "", rows: [], backdrop: null, w: 0, h: 0 };

  const sprite = ({ tone, text, data }: Cell) => {
    const look = match(tone)
      .with("head", () => ({ color: paper, background: nila, border: ink, size: TEXT.head }))
      .with("line", () => ({ color: ink, background: paper, border: inkSoft, size: TEXT.line }))
      .with("done", () => ({ color: paper, background: sage, border: ink, size: TEXT.line }))
      .with("bad", () => ({ color: paper, background: soga, border: ink, size: TEXT.line }))
      .with("button", () => ({ color: ink, background: gold, border: ink, size: TEXT.button }))
      .with("muted", () => ({ color: inkSoft, background: paper, border: inkSoft, size: TEXT.line }))
      .exhaustive();
    const sprite = makeTextSprite(text, { ...look, size: look.size * st.ui });
    sprite.material.depthTest = false;
    sprite.renderOrder = 7;
    sprite.visible = st.isShown;
    return data ? pickable(sprite, data) : sprite;
  };

  /** Puts every sign (and the backdrop) in place below the top-left corner. */
  const layout = () => {
    const [pad, cellGap, rowGap] = map([0.16, 0.12, 0.07], (k) => k * st.ui);
    const heights = map(st.rows, (row) => max(map(row, ({ scale }) => scale.y)) ?? 0);
    const widths = map(st.rows, (row) => sumBy(row, ({ scale }) => scale.x) + cellGap * Math.max(0, row.length - 1));
    st.w = (max(widths) ?? 0) + 2 * pad;
    st.h = sum(heights) + rowGap * Math.max(0, st.rows.length - 1) + 2 * pad;
    st.rows.reduce((top, row, index) => {
      const cy = top - heights[index] / 2;
      row.reduce((left, { position, scale }) => {
        position.copy(fromScreen(left + scale.x / 2, cy, PANEL_Y));
        return left + scale.x + cellGap;
      }, st.sx + pad);
      return top - heights[index] - rowGap;
    }, st.sy - pad);
    if (st.backdrop) disposeSprite(st.backdrop);
    st.backdrop = st.rows.length ? makeBackdrop(st.w, st.h, palette) : null;
    if (st.backdrop) {
      st.backdrop.position.copy(fromScreen(st.sx + st.w / 2, st.sy - st.h / 2, PANEL_Y - 0.05));
      group.add(st.backdrop);
    }
  };

  /** Moves the panel's top-left corner to a screen point. */
  const place = (sx: number, sy: number) => {
    Object.assign(st, { sx, sy });
    layout();
  };

  /** Rebuilds the signs when the rows changed. */
  const sync = (rows: Row[]) => {
    const key = JSON.stringify(rows);
    if (key === st.key) return;
    st.key = key;
    forEach(flatMap(st.rows), disposeSprite);
    st.rows = map(rows, (row) => map(row, sprite));
    const all = flatMap(st.rows);
    if (all.length) group.add(...all);
    layout();
  };

  /** New text scale: the signs grow or shrink in place and the panel is laid out again. */
  const setUi = (ui: number) => {
    forEach(flatMap(st.rows), ({ scale }) => scale.multiplyScalar(ui / st.ui));
    st.ui = ui;
    layout();
  };

  /** Shows or hides the panel (hidden signs cannot be clicked either). */
  const setShown = (isOn: boolean) => {
    st.isShown = group.visible = isOn;
    forEach(flatMap(st.rows), (sprite) => {
      sprite.visible = isOn;
    });
  };

  const size = () => ({ w: st.w, h: st.h });
  const center = () => fromScreen(st.sx + st.w / 2, st.sy - st.h / 2, PANEL_Y);
  /** Clickable signs (for picking without the rest of the scene in the way). */
  const targets = () => flatMap(st.rows);

  return { group, place, sync, setUi, setShown, size, center, targets };
}

export type Board = ReturnType<typeof createBoard>;
