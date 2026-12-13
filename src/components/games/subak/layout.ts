import * as THREE from "three";
import { flatMap, forEach, map, max, reduce } from "lodash-es";
import { allTiles } from "./rules";
import { boxOf, fromScreen, screenPoints, spriteRect, type ScreenBox } from "./frame";
import { placeRow, rowWidth, type PanelRow } from "./legend";
import { BANK_TOP } from "./terrain";
import type { SceneHandles } from "./scene";
import type { Spec } from "./types";

/**
 * Arranges one level for the canvas at hand. The terraces and the tray stay
 * put; a panel with the legend, the disjointness signs and the kentongan hangs
 * beside them on wide screens and under them on portrait ones. Text is sized
 * by the framer from the canvas pixels; the names and badges standing on the
 * terraces are capped so neighbouring tiles never make them touch.
 */

/** Largest in-world text (world units): a two-glyph spring name and a badge on the next tile still clear. */
const WORLD_CAP = 0.57;
const PANEL_GAP = 0.3;
/** Height of a lifted spring's name above its tile (lift + bob + tag offset). */
const HELD_TAG = 0.46 + 1.0;
const TRAY_TAG = 1.0;

/** Greedy lines of rows no wider than `width` (a lone row may be wider). */
const lines = (rows: PanelRow[], width: number, gap: number) =>
  reduce(
    rows,
    (acc: PanelRow[][], row) => {
      const last = acc[acc.length - 1];
      const used = last ? reduce(last, (w, r) => w + rowWidth(r) + gap, 0) : Infinity;
      return last && used + rowWidth(row) <= width ? [...acc.slice(0, -1), [...last, row]] : [...acc, [row]];
    },
    []
  );

export function createLayout(spec: Spec, scene: SceneHandles) {
  const { terrain, crops, shrines, button, signs, legend } = scene;
  const onBoard = [...map([...shrines.values()], "tag"), ...map([...crops.values()], "badge")];
  const inPanel = [button.tag, ...signs, ...flatMap(legend.rows)];
  const rows: PanelRow[] = [...legend.rows, ...map(signs, (s) => [s])];
  const movable: THREE.Object3D[] = [...onBoard, ...inPanel, button.group];
  const homes = new Map(map(movable, (o) => [o, { scale: o.scale.clone(), position: o.position.clone() }] as const));
  const restore = (o: THREE.Object3D, height?: number) => {
    const home = homes.get(o);
    if (!home) return;
    o.scale.copy(home.scale).multiplyScalar(height ? height / home.scale.y : 1);
    o.position.copy(home.position);
    o.userData.base = o.scale.clone();
  };

  /** Terraces, plots, tray and every spot a spring name can take (lifted over any tile included). */
  const boardBox = (text: number) => {
    const tagW = max(map([...shrines.values()], (s) => s.tag.scale.x)) ?? 0;
    const held = flatMap(allTiles(spec), (t) => spriteRect(new THREE.Vector3(t[0], terrain.topY(t) + HELD_TAG, t[1]), tagW, text));
    const tray = flatMap(scene.waiting, (s) => spriteRect(scene.traySlot(s.id).add(new THREE.Vector3(0, TRAY_TAG, 0)), tagW, text));
    const plots = flatMap([...crops.values()], (c) => [c.group, c.badge]);
    return boxOf([...screenPoints([...terrain.tiles, ...plots, ...scene.pedestals]), ...held, ...tray]);
  };

  /**
   * Lays the panel out in a column `width` wide whose top-left is (`left`, `top`):
   * rows flow into lines, the kentongan goes to their right when there is room, else below.
   */
  const hang = (left: number, top: number, width: number, text: number): ScreenBox => {
    const gap = text * 0.3;
    const pitch = text * 1.25;
    const kentongan = boxOf(screenPoints([button.group]));
    const side = kentongan.sx1 - kentongan.sx0 + gap;
    const beside = (max(map(rows, rowWidth)) ?? 0) <= width - side;
    const grid = lines(rows, beside ? width - side : width, gap);
    forEach(grid, (line, i) =>
      reduce(
        line,
        (sx, row) => {
          placeRow(row, sx, top - i * pitch, BANK_TOP);
          return sx + rowWidth(row) + gap;
        },
        left
      )
    );
    const rowsBottom = top - grid.length * pitch + (pitch - text);
    const buttonTop = beside ? top : rowsBottom - (pitch - text);
    const buttonLeft = beside ? left + width - (kentongan.sx1 - kentongan.sx0) : left;
    button.group.position.add(fromScreen(buttonLeft - kentongan.sx0, buttonTop - kentongan.sy1, 0));
    const placed = boxOf(screenPoints([button.group, ...flatMap(rows)]));
    return { sx0: left, sx1: Math.max(left + width, placed.sx1), sy0: placed.sy0, sy1: top };
  };

  /** Sizes the text (world units), arranges everything, and returns the box the camera should frame. */
  const apply = (wide: boolean, text: number): ScreenBox => {
    forEach(onBoard, (s) => restore(s, Math.min(text, WORLD_CAP)));
    forEach(inPanel, (s) => restore(s, text));
    restore(button.group);
    const board = boardBox(Math.min(text, WORLD_CAP));
    const widest = max(map(rows, rowWidth)) ?? 0;
    const panel = wide
      ? hang(board.sx1 + PANEL_GAP, board.sy1, widest, text)
      : hang(board.sx0, board.sy0 - PANEL_GAP, board.sx1 - board.sx0, text);
    return boxOf([
      { sx: board.sx0, sy: board.sy0 },
      { sx: board.sx1, sy: board.sy1 },
      { sx: panel.sx0, sy: panel.sy0 },
      { sx: panel.sx1, sy: panel.sy1 },
    ]);
  };

  return { apply };
}
