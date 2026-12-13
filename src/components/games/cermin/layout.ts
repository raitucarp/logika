import * as THREE from "three";
import { findIndex, map, max, maxBy, range, reduce, sum, take } from "lodash-es";
import type { IsoStage } from "../engine";
import { frameView } from "./camera";
import { groundAt, MARGIN, PORTRAIT_ASPECT, portraitView, unionBox, type ScreenBox } from "./frame";
import { createRoom } from "./room";
import { initialWorld, required } from "./rules";
import type { SceneHandles } from "./scene";
import { setText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Wide canvases keep the diorama as built: plates above their cabinets and
 * the whole hall framed. Portrait canvases get their own layout: every rule
 * plate and contents line moves into a table above the hall (one row per
 * cabinet, in number-key order), each cabinet shows a name badge instead,
 * and all in-world text is TEXT_PX high on screen (see `room.ts` for the
 * hall's own labels). The camera then frames only the playable things
 * (cabinets, pedestals, fruits, lamp, stone, the cords between them) and
 * the table; walls and trees may be cropped.
 */

/** Portrait sprite height in CSS px (a glyph is 2/3 of it, ≈ 12.4 px). */
const TEXT_PX = 18.6;
/** Gaps, as shares of the text height. */
const ROW_GAP = 0.2;
const COL_GAP = 0.35;
const TABLE_GAP = 0.5;
const INDENT = 0.8;
/**
 * A line stays beside its plate while, with the ✓ / ✗ mark a check puts in
 * front of it (≈ 15% wider), it would not shrink below an 11 px glyph.
 */
const MARK_ROOM = (1.15 * 11 * 1.5) / TEXT_PX;

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, scene: SceneHandles) {
  const table = new THREE.Group();
  stage.root.add(table);
  const cabs = [...scene.cabinets.values()];
  const room = createRoom(spec, scene);
  // Keep room for the line each ruled cabinet shows once it is right (its members in the opening hall).
  const opening = initialWorld(spec);
  cabs.forEach((c) => c.plaque.reserve(`${labels.okMark} ${setText(spec, required(spec, opening, c.id), labels)}`));

  /** Lines hanging under their plate (they did not fit beside it), and the content width the last frame allowed. */
  const fit = { wrapped: new Set<string>(), width: Infinity };

  /** Table above the room: plate column, then the line column (or the line on its own row under the plate). */
  const tableFor = (h: number, below: ScreenBox) => {
    const plateCol = max(map(cabs, (c) => c.plaque.plateWidth(h))) ?? 0;
    const lineAt = plateCol + COL_GAP * h;
    cabs.forEach((c) => lineAt + c.plaque.lineWidth(h) * MARK_ROOM > fit.width && fit.wrapped.add(c.id));
    const hangs = map(cabs, (c) => fit.wrapped.has(c.id));
    const widths = map(cabs, (c, i) => {
      const line = c.plaque.lineWidth(h);
      return line === 0 ? c.plaque.plateWidth(h) : hangs[i] ? Math.max(c.plaque.plateWidth(h), INDENT * h + line) : lineAt + line;
    });
    const width = Math.min(max(widths) ?? 0, fit.width);
    const x0 = width > below.sx1 - below.sx0 ? (below.sx0 + below.sx1 - width) / 2 : below.sx0;
    const rowH = h * (1 + ROW_GAP);
    const counts = map(hangs, (hang) => (hang ? 2 : 1));
    const starts = map(counts, (_, i) => sum(take(counts, i)));
    const y0 = below.sy1 + TABLE_GAP * h;
    const top = y0 + sum(counts) * rowH - ROW_GAP * h;
    return { x0, lineAt, hangs, starts, rowH, top, box: { sx0: x0, sx1: x0 + width, sy0: y0, sy1: top } };
  };

  const measure = (h: number, aspect: number) => {
    room.size(h);
    const hall = room.box();
    const rows = tableFor(h, hall);
    const view = portraitView(unionBox(hall, rows.box), aspect);
    fit.width = 2 * (view.hh * aspect - MARGIN);
    return { rows, view };
  };

  /**
   * Smallest text height (world units) that shows TEXT_PX on a canvas `h` px
   * high: the frame grows with the text, so scan sizes upwards, then narrow
   * the step that first reaches it. Where none does (a very small canvas),
   * take the size that shows the largest text.
   */
  const textSize = (aspect: number, h: number) => {
    const shown = (t: number) => (t * h) / (2 * measure(t, aspect).view.hh);
    const sizes = map(range(32), (k) => 0.2 * 1.06 ** k);
    const k = findIndex(sizes, (t) => shown(t) >= TEXT_PX);
    if (k < 0) return maxBy(sizes, shown) ?? sizes[0];
    if (k === 0) return sizes[0];
    const halve = ([lo, hi]: number[]) => (shown((lo + hi) / 2) >= TEXT_PX ? [lo, (lo + hi) / 2] : [(lo + hi) / 2, hi]);
    return reduce(range(6), halve, [sizes[k - 1], sizes[k]])[1];
  };

  const portrait = (w: number, h: number) => {
    const aspect = w / h;
    Object.assign(fit, { wrapped: new Set<string>(), width: Infinity });
    const size = textSize(aspect, h);
    const { rows, view } = measure(size, aspect);
    const right = view.mid.sx + view.hh * aspect - MARGIN / 2;
    cabs.forEach((c, i) => {
      const at = groundAt(rows.x0, rows.top - rows.starts[i] * rows.rowH - size / 2);
      const lineAt = rows.hangs[i] ? INDENT * size : rows.lineAt;
      table.add(c.plaque.group);
      c.plaque.group.position.set(at.x, 0, at.z);
      c.plaque.group.visible = c.group.visible;
      c.plaque.dock({ height: size, lineAt, lineDown: rows.hangs[i] ? rows.rowH : 0, lineMax: right - rows.x0 - lineAt });
    });
    stage.setView(view.center, view.half);
  };

  const landscape = (aspect: number) => {
    room.size(0);
    cabs.forEach((c) => {
      c.group.add(c.plaque.group);
      c.plaque.group.position.set(0, 0, 0);
      c.plaque.group.visible = true;
      c.plaque.dock(null);
    });
    frameView(stage, spec, aspect);
  };

  /** Lays the hall out for a canvas of this size (call again whenever it changes). */
  const arrange = (w: number, h: number) => (w / h < PORTRAIT_ASPECT ? portrait(w, h) : landscape(w / h));

  return { arrange };
}
