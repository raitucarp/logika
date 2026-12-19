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
      const used = last ? reduce(last, (width, r) => width + rowWidth(r) + gap, 0) : Infinity;
      return last && used + rowWidth(row) <= width ? [...acc.slice(0, -1), [...last, row]] : [...acc, [row]];
    },
    []
  );

export function createLayout(spec: Spec, scene: SceneHandles) {
  const { terrain, crops, shrines, button, signs, legend, waiting, traySlot, pedestals } = scene;
  const onBoard = [...map([...shrines.values()], "tag"), ...map([...crops.values()], "badge")];
  const inPanel = [button.tag, ...signs, ...flatMap(legend.rows)];
  const rows: PanelRow[] = [...legend.rows, ...map(signs, (sign) => [sign])];
  const movable: THREE.Object3D[] = [...onBoard, ...inPanel, button.group];
  const homes = new Map(map(movable, (node) => [node, { scale: node.scale.clone(), position: node.position.clone() }] as const));
  const restore = (node: THREE.Object3D, height?: number) => {
    const { scale, position, userData } = node;
    const home = homes.get(node);
    if (!home) return;
    scale.copy(home.scale).multiplyScalar(height ? height / home.scale.y : 1);
    position.copy(home.position);
    userData.base = scale.clone();
  };

  /** Terraces, plots, tray and every spot a spring name can take (lifted over any tile included). */
  const boardBox = (text: number) => {
    const tagW = max(map([...shrines.values()], ({ tag }) => tag.scale.x)) ?? 0;
    const held = flatMap(allTiles(spec), (tile) => spriteRect(new THREE.Vector3(tile[0], terrain.topY(tile) + HELD_TAG, tile[1]), tagW, text));
    const tray = flatMap(waiting, ({ id }) => spriteRect(traySlot(id).add(new THREE.Vector3(0, TRAY_TAG, 0)), tagW, text));
    const plots = flatMap([...crops.values()], ({ group, badge }) => [group, badge]);
    return boxOf([...screenPoints([...terrain.tiles, ...plots, ...pedestals]), ...held, ...tray]);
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
    const isBeside = (max(map(rows, rowWidth)) ?? 0) <= width - side;
    const grid = lines(rows, isBeside ? width - side : width, gap);
    forEach(grid, (line, index) =>
      reduce(
        line,
        (sx, row) => {
          placeRow(row, sx, top - index * pitch, BANK_TOP);
          return sx + rowWidth(row) + gap;
        },
        left
      )
    );
    const rowsBottom = top - grid.length * pitch + (pitch - text);
    const buttonTop = isBeside ? top : rowsBottom - (pitch - text);
    const buttonLeft = isBeside ? left + width - (kentongan.sx1 - kentongan.sx0) : left;
    button.group.position.add(fromScreen(buttonLeft - kentongan.sx0, buttonTop - kentongan.sy1, 0));
    const placed = boxOf(screenPoints([button.group, ...flatMap(rows)]));
    return { sx0: left, sx1: Math.max(left + width, placed.sx1), sy0: placed.sy0, sy1: top };
  };

  /** Sizes the text (world units), arranges everything, and returns the box the camera should frame. */
  const apply = (isWide: boolean, text: number): ScreenBox => {
    forEach(onBoard, (sprite) => restore(sprite, Math.min(text, WORLD_CAP)));
    forEach(inPanel, (sprite) => restore(sprite, text));
    restore(button.group);
    const board = boardBox(Math.min(text, WORLD_CAP));
    const widest = max(map(rows, rowWidth)) ?? 0;
    const panel = isWide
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
