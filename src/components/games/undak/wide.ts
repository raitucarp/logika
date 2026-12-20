import { find, map, min, sortBy } from "lodash-es";
import type { Room } from "./layout";
import type { Measures, Pack } from "./measure";
import { boardAt, boardHeight, fixtureAt, pitchOf, rowsOf, widthsOf, type Board, type Box, type Plan } from "./plan";
import { groundOf } from "./portrait";
import { fixtureDrop, fixtureSignY, pundenAt } from "./punden";

interface IsBoardHeightBelowRoomInput {
  rows: number;
}

/**
 * The wide composition (laptops, desktops, tablets held flat): the punden
 * with its yard in the middle, the lontar with the elder under it on the
 * left, the basket (close rounds) with the gong under it on the right. The
 * columns stand as tall as the punden when their slips allow.
 */

const GAP = 0.45;

/** Narrowest board whose rows still leave `room` of height; else the one with the fewest rows. */
function pickWidth(packs: Pack[], textSize: number, title: number, room: number) {
  const createOption = (width: number) => ({ width, rows: rowsOf(packs, textSize, width) });
  const options = sortBy(map(widthsOf(packs, textSize, title), createOption), ["width"]);
  const isBoardHeightBelowRoom = ({ rows }: IsBoardHeightBelowRoomInput) => boardHeight(textSize, rows) <= room;
  return find(options, isBoardHeightBelowRoom) ?? sortBy(options, ["rows", "width"])[0];
}

interface BoardShape {
  readonly width: number;
  readonly rows: number;
}

/** A column of an optional board over a fixture, its left edge at `x0`. */
function column(textSize: number, x0: number, top: number, board: BoardShape | null, fixtureWidth: number) {
  const width = Math.max(board?.width ?? 0, fixtureWidth);
  const currentBoard: Board | null = board
    ? boardAt(textSize, x0 + (width - board.width) / 2, board.width, board.rows, top)
    : null;
  const signY = (currentBoard ? currentBoard.bottom - 0.2 : top) - textSize / 2;
  return {
    width,
    board: currentBoard,
    fixture: fixtureAt(textSize, x0 + width / 2, signY),
    bottom: signY - fixtureDrop(textSize),
  };
}

/** The wide composition for labels `s` world units high, with `avail` units of width. */
export function wideAt(measures: Measures, room: Room, textSize: number, avail: number): Plan {
  const { lontarTitle, basketTitle } = measures;
  const punden = pundenAt(measures, room, textSize, avail * 0.4);
  const block = textSize + fixtureDrop(textSize) + 0.2;
  const height = punden.top - punden.bottom;
  const elderWidth = Math.max(0.75, measures.elder * textSize);
  const gongWidth = Math.max(1.05, measures.gong * textSize);
  const lontarPick = pickWidth(measures.lontar, textSize, lontarTitle, height - block);
  const basketPick =
    measures.basket.length > 0 ? pickWidth(measures.basket, textSize, basketTitle, height - block) : null;
  const leftWidth = Math.max(lontarPick.width, elderWidth);
  const left = column(textSize, punden.x0 - GAP - leftWidth, punden.top, lontarPick, elderWidth);
  const right = column(textSize, punden.x1 + GAP, punden.top, basketPick, gongWidth);
  const lontar = left.board ?? boardAt(textSize, 0, 1, 1, punden.top);
  const box: Box = {
    screenX0: punden.x0 - GAP - left.width,
    screenX1: punden.x1 + GAP + right.width,
    screenY0: min([punden.bottom, left.bottom, right.bottom]) ?? punden.bottom,
    screenY1: punden.top,
  };
  const depths = [
    lontar.z,
    left.fixture.z,
    right.fixture.z,
    ...(right.board ? [right.board.z] : []),
    punden.backZ,
    punden.grid.yardZ + punden.rows * punden.grid.rowZ,
  ];
  return {
    size: textSize,
    pitch: pitchOf(textSize),
    grid: punden.grid,
    signX: punden.signX,
    lontar,
    basket: right.board,
    gong: right.fixture,
    elder: left.fixture,
    signY: fixtureSignY(textSize),
    box,
    ground: groundOf(box, depths, punden.grid, punden.rows, 1.6),
    hasTrees: true,
  };
}
