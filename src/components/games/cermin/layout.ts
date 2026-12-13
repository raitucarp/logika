import * as THREE from "three";
import { clamp, findIndex, map, max, maxBy, range, reduce, sum, take } from "lodash-es";
import type { IsoStage } from "../engine";
import { groundAt, MARGIN, PORTRAIT_ASPECT, unionBox, viewFor, type ScreenBox } from "./frame";
import { createRoom } from "./room";
import { createVortex } from "./vortex";
import { initialWorld, required } from "./rules";
import type { SceneHandles } from "./scene";
import { setText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Every rule plate and contents line hangs in a table (one row per cabinet,
 * in number-key order): above the hall on portrait canvases, right of it on
 * wide ones. Each cabinet shows a name badge instead, and all in-world text
 * is set from the real canvas size (see `textPx`; `room.ts` places the
 * hall's own labels). The camera frames only the playable things (cabinets,
 * pedestals, fruits, lamp, stone, the cords between them) and the table;
 * walls and trees may be cropped, and the mirror vortex finds its own free
 * spot (`vortex.ts`).
 */

/** Gaps, as shares of the text height. */
const ROW_GAP = 0.2;
const COL_GAP = 0.35;
const TABLE_GAP = 0.5;
const INDENT = 0.8;
/** From this canvas width on, labels also keep clear of the cabinets and fruits themselves. */
const ROOMY = 500;
/** A glyph is 2/3 of a text sprite's height. */
const GLYPH = 2 / 3;
/** Smallest glyph (CSS px) and the canvas widths it is meant for; larger canvases get up to `grow` times more. */
const PHONE = { glyph: 12.4, width: 341, grow: 1.3 };
const WIDE = { glyph: 12.4, width: 960, grow: 1.5 };
/**
 * A line stays beside its plate while, with the ✓ / ✗ mark a check puts in
 * front of it (≈ 15% wider), it would not shrink below an 11 px glyph.
 */
const MARK_ROOM = (1.15 * 11) / (GLYPH * PHONE.glyph * 1.5);

/** Text sprite height (CSS px) for a canvas: 12.4 px glyphs on a phone or a 960 px wide canvas, more on larger ones. */
const textPx = (w: number, h: number) => {
  const k = w / h < PORTRAIT_ASPECT ? PHONE : WIDE;
  return (k.glyph * clamp(w / k.width, 1, k.grow)) / GLYPH;
};

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, scene: SceneHandles) {
  const table = new THREE.Group();
  stage.root.add(table);
  const cabs = [...scene.cabinets.values()];
  const room = createRoom(spec, scene);
  const vortex = createVortex(spec, scene, room.homeBoxes);
  // Keep room for the line each ruled cabinet shows once it is right (its members in the opening hall).
  const opening = initialWorld(spec);
  cabs.forEach((c) => c.plaque.reserve(`${labels.okMark} ${setText(spec, required(spec, opening, c.id), labels)}`));

  /** Lines hanging under their plate (they did not fit beside it), and the width the last frame left the table. */
  const fit = { wrapped: new Set<string>(), width: Infinity };

  /** The table: plate column, then the line column (or the line on its own row under the plate). */
  const tableFor = (h: number, hall: ScreenBox, wide: boolean) => {
    const plateCol = max(map(cabs, (c) => c.plaque.plateWidth(h))) ?? 0;
    const lineAt = plateCol + COL_GAP * h;
    cabs.forEach((c) => lineAt + c.plaque.lineWidth(h) * MARK_ROOM > fit.width && fit.wrapped.add(c.id));
    const hangs = map(cabs, (c) => fit.wrapped.has(c.id));
    const widths = map(cabs, (c, i) => {
      const line = c.plaque.lineWidth(h);
      return line === 0 ? c.plaque.plateWidth(h) : hangs[i] ? Math.max(c.plaque.plateWidth(h), INDENT * h + line) : lineAt + line;
    });
    const width = Math.min(max(widths) ?? 0, fit.width);
    const rowH = h * (1 + ROW_GAP);
    const counts = map(hangs, (hang) => (hang ? 2 : 1));
    const starts = map(counts, (_, i) => sum(take(counts, i)));
    const height = sum(counts) * rowH - ROW_GAP * h;
    const x0 = wide ? hall.sx1 + 2 * TABLE_GAP * h : width > hall.sx1 - hall.sx0 ? (hall.sx0 + hall.sx1 - width) / 2 : hall.sx0;
    const top = wide ? hall.sy1 : hall.sy1 + TABLE_GAP * h + height;
    return { x0, lineAt, hangs, starts, rowH, top, box: { sx0: x0, sx1: x0 + width, sy0: top - height, sy1: top } };
  };

  const measure = (h: number, w: number, ht: number) => {
    const wide = w / ht >= PORTRAIT_ASPECT;
    room.size(h, w >= ROOMY);
    const hall = room.box();
    const rows = tableFor(h, hall, wide);
    const view = viewFor(unionBox(hall, rows.box), w, ht);
    const right = view.mid.sx + (view.hh * w) / ht - MARGIN;
    fit.width = wide ? right - rows.x0 : right - (view.mid.sx - (view.hh * w) / ht + MARGIN);
    return { rows, view, right };
  };

  /**
   * Smallest text height (world units) that shows `textPx` on this canvas:
   * the frame grows with the text, so scan sizes upwards, then narrow the
   * step that first reaches it. Where none does (a very small canvas), take
   * the size that shows the largest text.
   */
  const textSize = (w: number, h: number) => {
    const target = textPx(w, h);
    const shown = (t: number) => t * measure(t, w, h).view.ppu;
    const sizes = map(range(40), (k) => 0.1 * 1.06 ** k);
    const k = findIndex(sizes, (t) => shown(t) >= target);
    if (k < 0) return maxBy(sizes, shown) ?? sizes[0];
    if (k === 0) return sizes[0];
    const halve = ([lo, hi]: number[]) => (shown((lo + hi) / 2) >= target ? [lo, (lo + hi) / 2] : [(lo + hi) / 2, hi]);
    return reduce(range(6), halve, [sizes[k - 1], sizes[k]])[1];
  };

  /** Lays the hall out for a canvas of this size (call again whenever it changes). */
  const arrange = (w: number, h: number) => {
    Object.assign(fit, { wrapped: new Set<string>(), width: Infinity });
    const size = textSize(w, h);
    const { rows, view, right } = measure(size, w, h);
    cabs.forEach((c, i) => {
      const at = groundAt(rows.x0, rows.top - rows.starts[i] * rows.rowH - size / 2);
      const lineAt = rows.hangs[i] ? INDENT * size : rows.lineAt;
      table.add(c.plaque.group);
      c.plaque.group.position.set(at.x, 0, at.z);
      c.plaque.group.visible = c.group.visible;
      c.plaque.dock({ height: size, lineAt, lineDown: rows.hangs[i] ? rows.rowH : 0, lineMax: right + MARGIN / 2 - rows.x0 - lineAt });
    });
    stage.setView(view.center, view.half);
    vortex.place(view, rows.box, w, h);
  };

  return { arrange };
}
