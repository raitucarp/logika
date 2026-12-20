import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { boardSize, CARD_SCALE } from "./layout";
import type { OrderInformation } from "./order";
import { makePegboard, type Pegboard } from "./pegboard";
import type { PortraitPlan } from "./plan";
import { dropObject, hitBox, label, scaleText } from "./sprites";

interface CardLine {
  text: string;
  options: TextSpriteOptions;
}

/**
 * The order card: a small table right of the workbench carrying a scaled
 * copy of the peg board with the wanted pattern (nila threads, or lit pegs
 * for a set), the customer's name, the formula on hint levels and the
 * wanted threads as a list (or their count when there are many). On phones
 * the list stands beside the small board and a long title takes two lines.
 */

const WOOD = "#8a5a36";

export interface CardText {
  readonly title: string;
  /** The title in two lines (customer, then the order). */
  readonly who: string;
  readonly what: string;
  readonly formula: string | null;
  /** Rows of the pair list (or a single count line). */
  readonly rows: string[];
}

interface CardHeld {
  layer: THREE.Group;
  board: Pegboard | null;
}

export function makeCard(palette: GamePalette, maxWidth: number, maxDepth: number) {
  const { soga, ink, nila, paper, paperDeep } = palette;
  const group = pickable(new THREE.Group(), { card: true });
  const tableWidth = maxWidth * CARD_SCALE + 0.4;
  const tableDepth = maxDepth * CARD_SCALE + 0.4;
  const table = makeBlock(tableWidth, 0.42, tableDepth, { color: WOOD, halftone: 0.4 }, 0.08);
  const customer = makeFigure(soga, ink);
  customer.position.set(tableWidth / 2 + 0.35, 0, -tableDepth / 2 + 0.3);
  const hit = hitBox(tableWidth, 1.4, tableDepth);
  group.add(table, customer, hit);
  const held: CardHeld = { layer: new THREE.Group(), board: null };
  group.add(held.layer);

  const setOrder = (
    information: OrderInformation,
    { who, what, title, formula, rows }: CardText,
    plan: PortraitPlan | null,
    textScale: number
  ) => {
    const { target } = information;
    dropObject(held.layer);
    const layer = new THREE.Group();
    const board = makePegboard(information.board, palette, {
      scale: CARD_SCALE,
      isInteractive: false,
      labelSize: 0.28,
      isStagger: !!plan,
    });
    board.group.position.y = 0.72;
    const look = { color: nila };
    const createThread = (key: string) => ({ key, look });
    board.setThreads(map(target.relation ?? [], createThread));
    board.setGlow(target.set);
    const back = -(boardSize(information.board).depth * CARD_SCALE) / 2 - 0.1;
    const titleOptions = { color: paper, background: soga, border: ink, size: 0.3 };
    const createTitle = (character: string) => ({ text: character, options: titleOptions });
    const titles = map(plan?.isSplit ? [who, what] : [title], createTitle);
    const createRowLine = (row: string) => ({ text: row, options: { color: ink, background: paperDeep, size: 0.28 } });
    const column = [
      ...(formula ? [{ text: formula, options: { color: ink, background: paper, border: nila, size: 0.32 } }] : []),
      ...map(rows, createRowLine),
    ];
    const lines = [...titles, ...column];
    const columnSpotOf =
      ({ card }: PortraitPlan) =>
      (index: number) =>
        card.columnAt(index, column.length);
    const createStackedSpot = (index: number) => ({
      x: 0,
      y: 1.55 + (lines.length - 1 - index) * 0.38 * textScale,
      z: back,
    });
    const spots = plan
      ? [...times(titles.length, plan.card.titleAt), ...times(column.length, columnSpotOf(plan))]
      : times(lines.length, createStackedSpot);
    const placeCardLine = ({ text, options }: CardLine, index: number) => {
      const sprite = label(text, options);
      sprite.position.set(spots[index].x, spots[index].y, spots[index].z);
      pickable(sprite, { card: true });
      layer.add(sprite);
    };
    lines.forEach(placeCardLine);
    layer.add(board.group);
    scaleText(layer, textScale);
    group.add(layer);
    Object.assign(held, { layer, board });
    customer.position.x = plan ? -tableWidth / 2 - 0.35 : tableWidth / 2 + 0.35;
    customer.userData.noFrame = !!plan;
  };

  const tick = (elapsed: number) => {
    held.board?.tick(elapsed);
    customer.rotation.y = -0.6 + Math.sin(elapsed * 0.8) * 0.2;
  };
  return { group, setOrder, tick };
}

export type Card = ReturnType<typeof makeCard>;
