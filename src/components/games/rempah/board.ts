import * as THREE from "three";
import { flatMap, forEach, map, max, sum, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import { makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { fromScreen } from "./frame";
import { PANEL_Y, TEXT } from "./layout";
import type { BoardState } from "./board-types";
import { createHeight, disposeSprite, makeBackdrop, readX } from "./board-helpers";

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

export function createBoard(root: THREE.Group, palette: GamePalette) {
  const { paper, nila, ink, inkSoft, sage, soga, gold } = palette;
  const group = new THREE.Group();
  root.add(group);
  const boardState: BoardState = {
    ui: 1,
    isShown: true,
    screenX: 0,
    screenY: 0,
    key: "",
    rows: [],
    backdrop: null,
    width: 0,
    height: 0,
  };

  const sprite = ({ tone, text, data }: Cell) => {
    const whenHead = () => ({ color: paper, background: nila, border: ink, size: TEXT.head });
    const whenLine = () => ({ color: ink, background: paper, border: inkSoft, size: TEXT.line });
    const whenDone = () => ({ color: paper, background: sage, border: ink, size: TEXT.line });
    const whenBad = () => ({ color: paper, background: soga, border: ink, size: TEXT.line });
    const whenButton = () => ({ color: ink, background: gold, border: ink, size: TEXT.button });
    const whenMuted = () => ({ color: inkSoft, background: paper, border: inkSoft, size: TEXT.line });
    const look = match(tone)
      .with("head", whenHead)
      .with("line", whenLine)
      .with("done", whenDone)
      .with("bad", whenBad)
      .with("button", whenButton)
      .with("muted", whenMuted)
      .exhaustive();
    const sprite = makeTextSprite(text, { ...look, size: look.size * boardState.ui });
    sprite.material.depthTest = false;
    sprite.renderOrder = 7;
    sprite.visible = boardState.isShown;
    return data ? pickable(sprite, data) : sprite;
  };

  /** Puts every sign (and the backdrop) in place below the top-left corner. */
  const layout = () => {
    const scaleSpacing = (spacing: number) => spacing * boardState.ui;
    const [pad, cellGap, rowGap] = map([0.16, 0.12, 0.07], scaleSpacing);
    const heights = map(boardState.rows, createHeight);
    const createWidth = (row: THREE.Sprite[]) => sumBy(row, readX) + cellGap * Math.max(0, row.length - 1);
    const widths = map(boardState.rows, createWidth);
    boardState.width = (max(widths) ?? 0) + 2 * pad;
    boardState.height = sum(heights) + rowGap * Math.max(0, boardState.rows.length - 1) + 2 * pad;
    const accumulateRowTops = (top: number, row: THREE.Sprite[], index: number) => {
      const centerY = top - heights[index] / 2;
      const accumulateCellEdges = (left: number, { position, scale }: THREE.Sprite) => {
        position.copy(fromScreen(left + scale.x / 2, centerY, PANEL_Y));
        return left + scale.x + cellGap;
      };
      row.reduce(accumulateCellEdges, boardState.screenX + pad);
      return top - heights[index] - rowGap;
    };
    boardState.rows.reduce(accumulateRowTops, boardState.screenY - pad);
    if (boardState.backdrop) disposeSprite(boardState.backdrop);
    boardState.backdrop = boardState.rows.length ? makeBackdrop(boardState.width, boardState.height, palette) : null;
    if (boardState.backdrop) {
      boardState.backdrop.position.copy(
        fromScreen(
          boardState.screenX + boardState.width / 2,
          boardState.screenY - boardState.height / 2,
          PANEL_Y - 0.05
        )
      );
      group.add(boardState.backdrop);
    }
  };

  /** Moves the panel's top-left corner to a screen point. */
  const place = (screenX: number, screenY: number) => {
    Object.assign(boardState, { screenX, screenY });
    layout();
  };

  /** Rebuilds the signs when the rows changed. */
  const synchronize = (rows: Row[]) => {
    const key = JSON.stringify(rows);
    if (key === boardState.key) return;
    boardState.key = key;
    forEach(flatMap(boardState.rows), disposeSprite);
    const createRowSprites = (row: Row) => map(row, sprite);
    boardState.rows = map(rows, createRowSprites);
    const all = flatMap(boardState.rows);
    if (all.length) group.add(...all);
    layout();
  };

  /** New text scale: the signs grow or shrink in place and the panel is laid out again. */
  const setUi = (ui: number) => {
    const rescaleSign = ({ scale }: THREE.Sprite) => scale.multiplyScalar(ui / boardState.ui);
    forEach(flatMap(boardState.rows), rescaleSign);
    boardState.ui = ui;
    layout();
  };

  /** Shows or hides the panel (hidden signs cannot be clicked either). */
  const setShown = (isOn: boolean) => {
    boardState.isShown = group.visible = isOn;
    const setSpriteVisible = (sprite: THREE.Sprite) => {
      sprite.visible = isOn;
    };
    forEach(flatMap(boardState.rows), setSpriteVisible);
  };

  const size = () => ({ width: boardState.width, height: boardState.height });
  const center = () =>
    fromScreen(boardState.screenX + boardState.width / 2, boardState.screenY - boardState.height / 2, PANEL_Y);
  /** Clickable signs (for picking without the rest of the scene in the way). */
  const targets = () => flatMap(boardState.rows);

  return { group, place, synchronize, setUi, setShown, size, center, targets };
}

export type Board = ReturnType<typeof createBoard>;
