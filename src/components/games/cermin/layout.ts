import * as THREE from "three";
import { clamp, findIndex, map, max, maxBy, range, reduce, sum, take } from "lodash-es";
import { match } from "ts-pattern";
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
const textPx = (width: number, height: number) => {
  const k = width / height < PORTRAIT_ASPECT ? PHONE : WIDE;
  return (k.glyph * clamp(width / k.width, 1, k.grow)) / GLYPH;
};

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, scene: SceneHandles) {
  const { root, setView } = stage;
  const table = new THREE.Group();
  root.add(table);
  const cabs = [...scene.cabinets.values()];
  const room = createRoom(spec, scene);
  const vortex = createVortex(spec, scene, room.homeBoxes);
  // Keep room for the line each ruled cabinet shows once it is right (its members in the opening hall).
  const opening = initialWorld(spec);
  cabs.forEach(({ plaque, id }) => plaque.reserve(`${labels.okMark} ${setText(spec, required(spec, opening, id), labels)}`));

  /** Lines hanging under their plate (they did not fit beside it), and the width the last frame left the table. */
  const fit = { wrapped: new Set<string>(), width: Infinity };

  /** The table: plate column, then the line column (or the line on its own row under the plate). */
  const tableFor = (h: number, { sx1, sx0, sy1 }: ScreenBox, isWide: boolean) => {
    const plateCol = max(map(cabs, ({ plaque }) => plaque.plateWidth(h))) ?? 0;
    const lineAt = plateCol + COL_GAP * h;
    cabs.forEach(({ plaque, id }) => lineAt + plaque.lineWidth(h) * MARK_ROOM > fit.width && fit.wrapped.add(id));
    const hangs = map(cabs, ({ id }) => fit.wrapped.has(id));
    const widths = map(cabs, ({ plaque }, index) => {
      const line = plaque.lineWidth(h);
      return match(line)
        .when(() => line === 0, () => plaque.plateWidth(h))
        .when(() => hangs[index], () => Math.max(plaque.plateWidth(h), INDENT * h + line))
        .otherwise(() => lineAt + line);
    });
    const width = Math.min(max(widths) ?? 0, fit.width);
    const rowH = h * (1 + ROW_GAP);
    const counts = map(hangs, (shouldHang) => (shouldHang ? 2 : 1));
    const starts = map(counts, (_, index) => sum(take(counts, index)));
    const height = sum(counts) * rowH - ROW_GAP * h;
    const x0 = match(isWide)
      .when(() => isWide, () => sx1 + 2 * TABLE_GAP * h)
      .when(() => width > sx1 - sx0, () => (sx0 + sx1 - width) / 2)
      .otherwise(() => sx0);
    const top = isWide ? sy1 : sy1 + TABLE_GAP * h + height;
    return { x0, lineAt, hangs, starts, rowH, top, box: { sx0: x0, sx1: x0 + width, sy0: top - height, sy1: top } };
  };

  const measure = (height: number, width: number, ht: number) => {
    const isWide = width / ht >= PORTRAIT_ASPECT;
    room.size(height, width >= ROOMY);
    const hall = room.box();
    const rows = tableFor(height, hall, isWide);
    const view = viewFor(unionBox(hall, rows.box), width, ht);
    const right = view.mid.sx + (view.hh * width) / ht - MARGIN;
    fit.width = isWide ? right - rows.x0 : right - (view.mid.sx - (view.hh * width) / ht + MARGIN);
    return { rows, view, right };
  };

  /**
   * Smallest text height (world units) that shows `textPx` on this canvas:
   * the frame grows with the text, so scan sizes upwards, then narrow the
   * step that first reaches it. Where none does (a very small canvas), take
   * the size that shows the largest text.
   */
  const textSize = (width: number, height: number) => {
    const target = textPx(width, height);
    const shown = (t: number) => t * measure(t, width, height).view.ppu;
    const sizes = map(range(40), (index) => 0.1 * 1.06 ** index);
    const foundIndex = findIndex(sizes, (size) => shown(size) >= target);
    if (foundIndex < 0) return maxBy(sizes, shown) ?? sizes[0];
    if (foundIndex === 0) return sizes[0];
    const halve = ([lo, hi]: number[]) => (shown((lo + hi) / 2) >= target ? [lo, (lo + hi) / 2] : [(lo + hi) / 2, hi]);
    return reduce(range(6), halve, [sizes[foundIndex - 1], sizes[foundIndex]])[1];
  };

  /** Lays the hall out for a canvas of this size (call again whenever it changes). */
  const arrange = (width: number, height: number) => {
    Object.assign(fit, { wrapped: new Set<string>(), width: Infinity });
    const size = textSize(width, height);
    const { rows, view, right } = measure(size, width, height);
    cabs.forEach(({ plaque, group }, index) => {
      const at = groundAt(rows.x0, rows.top - rows.starts[index] * rows.rowH - size / 2);
      const lineAt = rows.hangs[index] ? INDENT * size : rows.lineAt;
      table.add(plaque.group);
      plaque.group.position.set(at.x, 0, at.z);
      plaque.group.visible = group.visible;
      plaque.dock({ height: size, lineAt, lineDown: rows.hangs[index] ? rows.rowH : 0, lineMax: right + MARGIN / 2 - rows.x0 - lineAt });
    });
    setView(view.center, view.half);
    vortex.place(view, rows.box, width, height);
  };

  return { arrange };
}
