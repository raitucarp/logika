import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { boardSize, CARD_SCALE } from "./layout";
import type { OrderInfo } from "./order";
import { makePegboard, type Pegboard } from "./pegboard";
import { dropObject, hitBox, label } from "./sprites";

/**
 * The order card: a small table right of the workbench carrying a scaled
 * copy of the peg board with the wanted pattern (nila threads, or lit pegs
 * for a set), the customer's name, the formula on hint levels and the
 * wanted threads as a list (or their count when there are many).
 */

const WOOD = "#8a5a36";

export interface CardText {
  title: string;
  formula: string | null;
  /** Rows of the pair list (or a single count line). */
  rows: string[];
}

export function makeCard(palette: GamePalette, ui: number, maxW: number, maxD: number) {
  const group = pickable(new THREE.Group(), { card: true });
  const tableW = maxW * CARD_SCALE + 0.4;
  const tableD = maxD * CARD_SCALE + 0.4;
  const table = makeBlock(tableW, 0.42, tableD, { color: WOOD, halftone: 0.4 }, 0.08);
  const customer = makeFigure(palette.soga, palette.ink);
  customer.position.set(tableW / 2 + 0.35, 0, -tableD / 2 + 0.3);
  const hit = hitBox(tableW, 1.4, tableD);
  group.add(table, customer, hit);
  const held = { layer: new THREE.Group(), board: null as Pegboard | null };
  group.add(held.layer);

  const setOrder = (info: OrderInfo, text: CardText) => {
    dropObject(held.layer);
    const layer = new THREE.Group();
    const board = makePegboard(info.board, palette, { scale: CARD_SCALE, ui, interactive: false, labelSize: 0.28 });
    board.group.position.y = 0.72;
    const look = { color: palette.nila };
    board.setThreads(map(info.target.rel ?? [], (key) => ({ key, look })));
    board.setGlow(info.target.set);
    const back = -(boardSize(info.board).d * CARD_SCALE) / 2 - 0.1;
    const lines = [
      { text: text.title, opts: { color: palette.paper, background: palette.soga, border: palette.ink, size: 0.3 * ui } },
      ...(text.formula ? [{ text: text.formula, opts: { color: palette.ink, background: palette.paper, border: palette.nila, size: 0.32 * ui } }] : []),
      ...map(text.rows, (row) => ({ text: row, opts: { color: palette.ink, background: palette.paperDeep, size: 0.28 * ui } })),
    ];
    const step = 0.36 * ui;
    lines.forEach((l, i) => {
      const s = label(l.text, l.opts);
      s.position.set(0, 1.55 + (lines.length - 1 - i) * step, back);
      pickable(s, { card: true });
      layer.add(s);
    });
    layer.add(board.group);
    group.add(layer);
    Object.assign(held, { layer, board });
  };

  const tick = (elapsed: number) => {
    held.board?.tick(elapsed);
    customer.rotation.y = -0.6 + Math.sin(elapsed * 0.8) * 0.2;
  };
  return { group, setOrder, tick };
}

export type Card = ReturnType<typeof makeCard>;
