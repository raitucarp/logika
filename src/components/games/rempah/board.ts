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
  text: string;
  tone: Tone;
  data?: Record<string, unknown>;
}

export type Row = Cell[];

const disposeSprite = (s: THREE.Sprite) => {
  s.removeFromParent();
  s.material.map?.dispose();
  s.material.dispose();
};

/** Rounded paper rectangle of w × h world units. */
function makeBackdrop(w: number, h: number, palette: GamePalette) {
  const px = 90;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(8, Math.ceil(w * px));
  canvas.height = Math.max(8, Math.ceil(h * px));
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = palette.paperDeep;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 22);
    ctx.fill();
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.94, depthTest: false, depthWrite: false }));
  s.scale.set(w, h, 1);
  s.renderOrder = 6;
  return s;
}

export function createBoard(root: THREE.Group, palette: GamePalette) {
  const group = new THREE.Group();
  root.add(group);
  const st = { ui: 1, shown: true, sx: 0, sy: 0, key: "", rows: [] as THREE.Sprite[][], backdrop: null as THREE.Sprite | null, w: 0, h: 0 };

  const sprite = (c: Cell) => {
    const look = match(c.tone)
      .with("head", () => ({ color: palette.paper, background: palette.nila, border: palette.ink, size: TEXT.head }))
      .with("line", () => ({ color: palette.ink, background: palette.paper, border: palette.inkSoft, size: TEXT.line }))
      .with("done", () => ({ color: palette.paper, background: palette.sage, border: palette.ink, size: TEXT.line }))
      .with("bad", () => ({ color: palette.paper, background: palette.soga, border: palette.ink, size: TEXT.line }))
      .with("button", () => ({ color: palette.ink, background: palette.gold, border: palette.ink, size: TEXT.button }))
      .with("muted", () => ({ color: palette.inkSoft, background: palette.paper, border: palette.inkSoft, size: TEXT.line }))
      .exhaustive();
    const s = makeTextSprite(c.text, { ...look, size: look.size * st.ui });
    s.material.depthTest = false;
    s.renderOrder = 7;
    s.visible = st.shown;
    return c.data ? pickable(s, c.data) : s;
  };

  /** Puts every sign (and the backdrop) in place below the top-left corner. */
  const layout = () => {
    const [pad, cellGap, rowGap] = map([0.16, 0.12, 0.07], (k) => k * st.ui);
    const heights = map(st.rows, (r) => max(map(r, (s) => s.scale.y)) ?? 0);
    const widths = map(st.rows, (r) => sumBy(r, (s) => s.scale.x) + cellGap * Math.max(0, r.length - 1));
    st.w = (max(widths) ?? 0) + 2 * pad;
    st.h = sum(heights) + rowGap * Math.max(0, st.rows.length - 1) + 2 * pad;
    st.rows.reduce((top, r, i) => {
      const cy = top - heights[i] / 2;
      r.reduce((left, s) => {
        s.position.copy(fromScreen(left + s.scale.x / 2, cy, PANEL_Y));
        return left + s.scale.x + cellGap;
      }, st.sx + pad);
      return top - heights[i] - rowGap;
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
    st.rows = map(rows, (r) => map(r, sprite));
    const all = flatMap(st.rows);
    if (all.length) group.add(...all);
    layout();
  };

  /** New text scale: the signs grow or shrink in place and the panel is laid out again. */
  const setUi = (ui: number) => {
    forEach(flatMap(st.rows), (s) => s.scale.multiplyScalar(ui / st.ui));
    st.ui = ui;
    layout();
  };

  /** Shows or hides the panel (hidden signs cannot be clicked either). */
  const setShown = (on: boolean) => {
    st.shown = group.visible = on;
    forEach(flatMap(st.rows), (s) => {
      s.visible = on;
    });
  };

  const size = () => ({ w: st.w, h: st.h });
  const center = () => fromScreen(st.sx + st.w / 2, st.sy - st.h / 2, PANEL_Y);
  /** Clickable signs (for picking without the rest of the scene in the way). */
  const targets = () => flatMap(st.rows);

  return { group, place, sync, setUi, setShown, size, center, targets };
}

export type Board = ReturnType<typeof createBoard>;
