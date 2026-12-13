import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { boardSize, CARD_SCALE } from "./layout";
import type { OrderInfo } from "./order";
import { makePegboard, type Pegboard } from "./pegboard";
import type { PortraitPlan } from "./plan";
import { dropObject, hitBox, label, scaleText } from "./sprites";

/**
 * The order card: a small table right of the workbench carrying a scaled
 * copy of the peg board with the wanted pattern (nila threads, or lit pegs
 * for a set), the customer's name, the formula on hint levels and the
 * wanted threads as a list (or their count when there are many). On phones
 * the list stands beside the small board and a long title takes two lines.
 */

const WOOD = "#8a5a36";

export interface CardText {
  title: string;
  /** The title in two lines (customer, then the order). */
  who: string;
  what: string;
  formula: string | null;
  /** Rows of the pair list (or a single count line). */
  rows: string[];
}

export function makeCard(palette: GamePalette, maxW: number, maxD: number) {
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

  const setOrder = (info: OrderInfo, text: CardText, plan: PortraitPlan | null, k: number) => {
    dropObject(held.layer);
    const layer = new THREE.Group();
    const board = makePegboard(info.board, palette, { scale: CARD_SCALE, interactive: false, labelSize: 0.28, stagger: !!plan });
    board.group.position.y = 0.72;
    const look = { color: palette.nila };
    board.setThreads(map(info.target.rel ?? [], (key) => ({ key, look })));
    board.setGlow(info.target.set);
    const back = -(boardSize(info.board).d * CARD_SCALE) / 2 - 0.1;
    const titleOpts = { color: palette.paper, background: palette.soga, border: palette.ink, size: 0.3 };
    const titles = map(plan?.split ? [text.who, text.what] : [text.title], (t) => ({ text: t, opts: titleOpts }));
    const col = [
      ...(text.formula ? [{ text: text.formula, opts: { color: palette.ink, background: palette.paper, border: palette.nila, size: 0.32 } }] : []),
      ...map(text.rows, (row) => ({ text: row, opts: { color: palette.ink, background: palette.paperDeep, size: 0.28 } })),
    ];
    const lines = [...titles, ...col];
    const spots = plan
      ? [...map(titles, (_, j) => plan.card.titleAt(j)), ...map(col, (_, i) => plan.card.colAt(i, col.length))]
      : map(lines, (_, i) => ({ x: 0, y: 1.55 + (lines.length - 1 - i) * 0.38 * k, z: back }));
    lines.forEach((l, i) => {
      const s = label(l.text, l.opts);
      s.position.set(spots[i].x, spots[i].y, spots[i].z);
      pickable(s, { card: true });
      layer.add(s);
    });
    layer.add(board.group);
    scaleText(layer, k);
    group.add(layer);
    Object.assign(held, { layer, board });
    customer.position.x = plan ? -tableW / 2 - 0.35 : tableW / 2 + 0.35;
    customer.userData.noFrame = !!plan;
  };

  const tick = (elapsed: number) => {
    held.board?.tick(elapsed);
    customer.rotation.y = -0.6 + Math.sin(elapsed * 0.8) * 0.2;
  };
  return { group, setOrder, tick };
}

export type Card = ReturnType<typeof makeCard>;
