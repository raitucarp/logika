import * as THREE from "three";
import { flatMap, forEach, map, max, reduce } from "lodash-es";
import { allTiles } from "./board-tiles";
import { boxOf, fromScreen, type ScreenBox } from "./frame";
import { screenPoints, spriteRectangle } from "./frame-points";
import { placeRow, rowWidth, type PanelRow } from "./legend";
import { BANK_TOP } from "./terrain";
import type { SceneHandles } from "./scene";
import type { Specification, SourceSpecification } from "./types";
import type { Shrine } from "./shrine";
import type { Tile } from "./board-tiles";

interface CreatePlotInput {
  group: THREE.Group;
  badge: THREE.Sprite;
}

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
const lines = (rows: PanelRow[], width: number, gap: number) => {
  const appendRowToLines = (accumulator: PanelRow[][], row: PanelRow) => {
    const last = accumulator[accumulator.length - 1];
    const accumulateRowWidth = (width: number, row: PanelRow) => width + rowWidth(row) + gap;
    const used = last ? reduce(last, accumulateRowWidth, 0) : Infinity;
    return last && used + rowWidth(row) <= width
      ? [...accumulator.slice(0, -1), [...last, row]]
      : [...accumulator, [row]];
  };
  return reduce(rows, appendRowToLines, []);
};

const wrapSignRow = (sign: THREE.Sprite) => [sign];
const rememberHome = (node: THREE.Object3D) =>
  [node, { scale: node.scale.clone(), position: node.position.clone() }] as const;
const readX = ({ tag }: Shrine) => tag.scale.x;
const createPlot = ({ group, badge }: CreatePlotInput) => [group, badge];

export function createLayout(specification: Specification, scene: SceneHandles) {
  const { terrain, crops, shrines, button, signs, legend, waiting, traySlot, pedestals } = scene;
  const onBoard = [...map([...shrines.values()], "tag"), ...map([...crops.values()], "badge")];
  const inPanel = [button.tag, ...signs, ...flatMap(legend.rows)];
  const rows: PanelRow[] = [...legend.rows, ...map(signs, wrapSignRow)];
  const movable: THREE.Object3D[] = [...onBoard, ...inPanel, button.group];
  const homes = new Map(map(movable, rememberHome));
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
    const tagWidth = max(map([...shrines.values()], readX)) ?? 0;
    const measureHeldTag = (tile: Tile) =>
      spriteRectangle(new THREE.Vector3(tile[0], terrain.topY(tile) + HELD_TAG, tile[1]), tagWidth, text);
    const held = flatMap(allTiles(specification), measureHeldTag);
    const measureTrayTag = ({ id }: SourceSpecification) =>
      spriteRectangle(traySlot(id).add(new THREE.Vector3(0, TRAY_TAG, 0)), tagWidth, text);
    const tray = flatMap(waiting, measureTrayTag);
    const plots = flatMap([...crops.values()], createPlot);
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
    const side = kentongan.screenX1 - kentongan.screenX0 + gap;
    const isBeside = (max(map(rows, rowWidth)) ?? 0) <= width - side;
    const grid = lines(rows, isBeside ? width - side : width, gap);
    const placeLine = (line: PanelRow[], index: number) => {
      const placeNextRow = (total: number, row: PanelRow) => {
        placeRow(row, total, top - index * pitch, BANK_TOP);
        return total + rowWidth(row) + gap;
      };
      return reduce(line, placeNextRow, left);
    };
    forEach(grid, placeLine);
    const rowsBottom = top - grid.length * pitch + (pitch - text);
    const buttonTop = isBeside ? top : rowsBottom - (pitch - text);
    const buttonLeft = isBeside ? left + width - (kentongan.screenX1 - kentongan.screenX0) : left;
    button.group.position.add(fromScreen(buttonLeft - kentongan.screenX0, buttonTop - kentongan.screenY1, 0));
    const placed = boxOf(screenPoints([button.group, ...flatMap(rows)]));
    return {
      screenX0: left,
      screenX1: Math.max(left + width, placed.screenX1),
      screenY0: placed.screenY0,
      screenY1: top,
    };
  };

  /** Sizes the text (world units), arranges everything, and returns the box the camera should frame. */
  const apply = (isWide: boolean, text: number): ScreenBox => {
    const scaleBoardSprite = (sprite: THREE.Sprite) => restore(sprite, Math.min(text, WORLD_CAP));
    forEach(onBoard, scaleBoardSprite);
    const scalePanelSprite = (sprite: THREE.Sprite) => restore(sprite, text);
    forEach(inPanel, scalePanelSprite);
    restore(button.group);
    const board = boardBox(Math.min(text, WORLD_CAP));
    const widest = max(map(rows, rowWidth)) ?? 0;
    const panel = isWide
      ? hang(board.screenX1 + PANEL_GAP, board.screenY1, widest, text)
      : hang(board.screenX0, board.screenY0 - PANEL_GAP, board.screenX1 - board.screenX0, text);
    return boxOf([
      { screenX: board.screenX0, screenY: board.screenY0 },
      { screenX: board.screenX1, screenY: board.screenY1 },
      { screenX: panel.screenX0, screenY: panel.screenY0 },
      { screenX: panel.screenX1, screenY: panel.screenY1 },
    ]);
  };

  return { apply };
}
