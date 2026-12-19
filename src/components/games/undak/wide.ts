import { find, map, min, sortBy } from "lodash-es";
import type { Room } from "./layout";
import type { Measures, Pack } from "./measure";
import { boardAt, boardHeight, fixtureAt, pitchOf, rowsOf, widthsOf, type Board, type Box, type Plan } from "./plan";
import { groundOf } from "./portrait";
import { fixtureDrop, fixtureSignY, pundenAt } from "./punden";

/**
 * The wide composition (laptops, desktops, tablets held flat): the punden
 * with its yard in the middle, the lontar with the elder under it on the
 * left, the basket (close rounds) with the gong under it on the right. The
 * columns stand as tall as the punden when their slips allow.
 */

const GAP = 0.45;

/** Narrowest board whose rows still leave `room` of height; else the one with the fewest rows. */
function pickWidth(packs: Pack[], s: number, title: number, room: number) {
  const options = sortBy(
    map(widthsOf(packs, s, title), (width) => ({ w: width, rows: rowsOf(packs, s, width) })),
    ["w"]
  );
  return find(options, ({ rows }) => boardHeight(s, rows) <= room) ?? sortBy(options, ["rows", "w"])[0];
}

/** A column of an optional board over a fixture, its left edge at `x0`. */
function column(s: number, x0: number, top: number, board: { readonly w: number; readonly rows: number } | null, fixtureW: number) {
  const width = Math.max(board?.w ?? 0, fixtureW);
  const currentBoard: Board | null = board ? boardAt(s, x0 + (width - board.w) / 2, board.w, board.rows, top) : null;
  const signY = (currentBoard ? currentBoard.bottom - 0.2 : top) - s / 2;
  return { width, board: currentBoard, fixture: fixtureAt(s, x0 + width / 2, signY), bottom: signY - fixtureDrop(s) };
}

/** The wide composition for labels `s` world units high, with `avail` units of width. */
export function wideAt(measures: Measures, room: Room, s: number, avail: number): Plan {
  const { lontarTitle, basketTitle } = measures;
  const punden = pundenAt(measures, room, s, avail * 0.4);
  const block = s + fixtureDrop(s) + 0.2;
  const height = punden.top - punden.bottom;
  const elderW = Math.max(0.75, measures.elder * s);
  const gongW = Math.max(1.05, measures.gong * s);
  const lontarPick = pickWidth(measures.lontar, s, lontarTitle, height - block);
  const basketPick = measures.basket.length > 0 ? pickWidth(measures.basket, s, basketTitle, height - block) : null;
  const leftW = Math.max(lontarPick.w, elderW);
  const left = column(s, punden.x0 - GAP - leftW, punden.top, lontarPick, elderW);
  const right = column(s, punden.x1 + GAP, punden.top, basketPick, gongW);
  const lontar = left.board ?? boardAt(s, 0, 1, 1, punden.top);
  const box: Box = {
    sx0: punden.x0 - GAP - left.width,
    sx1: punden.x1 + GAP + right.width,
    sy0: min([punden.bottom, left.bottom, right.bottom]) ?? punden.bottom,
    sy1: punden.top,
  };
  const depths = [lontar.z, left.fixture.z, right.fixture.z, ...(right.board ? [right.board.z] : []), punden.backZ, punden.grid.yardZ + punden.rows * punden.grid.rowZ];
  return {
    size: s,
    pitch: pitchOf(s),
    grid: punden.grid,
    signX: punden.signX,
    lontar,
    basket: right.board,
    gong: right.fixture,
    elder: left.fixture,
    signY: fixtureSignY(s),
    box,
    ground: groundOf(box, depths, punden.grid, punden.rows, 1.6),
    hasTrees: true,
  };
}
