import * as THREE from "three";
import { findIndex, map, maxBy, range, reduce } from "lodash-es";
import type { IsometricStage } from "../engine";
import { groundAt, MARGIN, PORTRAIT_ASPECT, unionBox, viewFor } from "./frame";
import { createRoom } from "./room";
import { createVortex } from "./vortex";
import { required } from "./rules";
import { initialWorld } from "./hall-world";
import type { SceneHandles } from "./scene";
import { setText } from "./text";
import type { Labels, Specification } from "./types";
import type { CabinetView } from "./cabinet";
import { createSize, INDENT, ROOMY, textPixels } from "./layout-helpers";
import { createTableLayout } from "./layout-table";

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


export function createLayout(stage: IsometricStage, specification: Specification, labels: Labels, scene: SceneHandles) {
  const { root, setView } = stage;
  const table = new THREE.Group();
  root.add(table);
  const cabs = [...scene.cabinets.values()];
  const room = createRoom(specification, scene);
  const vortex = createVortex(specification, scene, room.homeBoxes);
  // Keep room for the line each ruled cabinet shows once it is right (its members in the opening hall).
  const opening = initialWorld(specification);
  const reservePlaqueText = ({ plaque, id }: CabinetView) =>
    plaque.reserve(`${labels.okMark} ${setText(specification, required(specification, opening, id), labels)}`);
  cabs.forEach(reservePlaqueText);

  /** Lines hanging under their plate (they did not fit beside it), and the width the last frame left the table. */
  const fit = { wrapped: new Set<string>(), width: Infinity };
  const { tableFor } = createTableLayout({ cabs, fit });

  const measure = (height: number, width: number, canvasHeight: number) => {
    const isWide = width / canvasHeight >= PORTRAIT_ASPECT;
    room.size(height, width >= ROOMY);
    const hall = room.box();
    const rows = tableFor(height, hall, isWide);
    const view = viewFor(unionBox(hall, rows.box), width, canvasHeight);
    const right = view.mid.screenX + (view.halfHeight * width) / canvasHeight - MARGIN;
    fit.width = isWide
      ? right - rows.x0
      : right - (view.mid.screenX - (view.halfHeight * width) / canvasHeight + MARGIN);
    return { rows, view, right };
  };

  /**
   * Smallest text height (world units) that shows `textPx` on this canvas:
   * the frame grows with the text, so scan sizes upwards, then narrow the
   * step that first reaches it. Where none does (a very small canvas), take
   * the size that shows the largest text.
   */
  const textSize = (width: number, height: number) => {
    const target = textPixels(width, height);
    const shown = (textHeight: number) => textHeight * measure(textHeight, width, height).view.ppu;
    const sizes = map(range(40), createSize);
    const isShownAboveTarget = (size: number) => shown(size) >= target;
    const foundIndex = findIndex(sizes, isShownAboveTarget);
    if (foundIndex < 0) return maxBy(sizes, shown) ?? sizes[0];
    if (foundIndex === 0) return sizes[0];
    const halve = ([low, high]: number[]) =>
      shown((low + high) / 2) >= target ? [low, (low + high) / 2] : [(low + high) / 2, high];
    return reduce(range(6), halve, [sizes[foundIndex - 1], sizes[foundIndex]])[1];
  };

  /** Lays the hall out for a canvas of this size (call again whenever it changes). */
  const arrange = (width: number, height: number) => {
    Object.assign(fit, { wrapped: new Set<string>(), width: Infinity });
    const size = textSize(width, height);
    const { rows, view, right } = measure(size, width, height);
    const arrangePlaque = ({ plaque, group }: CabinetView, index: number) => {
      const at = groundAt(rows.x0, rows.top - rows.starts[index] * rows.rowHeight - size / 2);
      const lineAt = rows.hangs[index] ? INDENT * size : rows.lineAt;
      table.add(plaque.group);
      plaque.group.position.set(at.x, 0, at.z);
      plaque.group.visible = group.visible;
      plaque.dock({
        height: size,
        lineAt,
        lineDown: rows.hangs[index] ? rows.rowHeight : 0,
        lineMax: right + MARGIN / 2 - rows.x0 - lineAt,
      });
    };
    cabs.forEach(arrangePlaque);
    setView(view.center, view.half);
    vortex.place(view, rows.box, width, height);
  };

  return { arrange };
}
