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
    map(widthsOf(packs, s, title), (w) => ({ w, rows: rowsOf(packs, s, w) })),
    ["w"]
  );
  return find(options, (o) => boardHeight(s, o.rows) <= room) ?? sortBy(options, ["rows", "w"])[0];
}

/** A column of an optional board over a fixture, its left edge at `x0`. */
function column(s: number, x0: number, top: number, board: { w: number; rows: number } | null, fixtureW: number) {
  const width = Math.max(board?.w ?? 0, fixtureW);
  const b: Board | null = board ? boardAt(s, x0 + (width - board.w) / 2, board.w, board.rows, top) : null;
  const signY = (b ? b.bottom - 0.2 : top) - s / 2;
  return { width, board: b, fixture: fixtureAt(s, x0 + width / 2, signY), bottom: signY - fixtureDrop(s) };
}

/** The wide composition for labels `s` world units high, with `avail` units of width. */
export function wideAt(m: Measures, room: Room, s: number, avail: number): Plan {
  const p = pundenAt(m, room, s, avail * 0.4);
  const block = s + fixtureDrop(s) + 0.2;
  const height = p.top - p.bottom;
  const elderW = Math.max(0.75, m.elder * s);
  const gongW = Math.max(1.05, m.gong * s);
  const lontarPick = pickWidth(m.lontar, s, m.lontarTitle, height - block);
  const basketPick = m.basket.length > 0 ? pickWidth(m.basket, s, m.basketTitle, height - block) : null;
  const leftW = Math.max(lontarPick.w, elderW);
  const left = column(s, p.x0 - GAP - leftW, p.top, lontarPick, elderW);
  const right = column(s, p.x1 + GAP, p.top, basketPick, gongW);
  const lontar = left.board ?? boardAt(s, 0, 1, 1, p.top);
  const box: Box = {
    sx0: p.x0 - GAP - left.width,
    sx1: p.x1 + GAP + right.width,
    sy0: min([p.bottom, left.bottom, right.bottom]) ?? p.bottom,
    sy1: p.top,
  };
  const depths = [lontar.z, left.fixture.z, right.fixture.z, ...(right.board ? [right.board.z] : []), p.backZ, p.grid.yardZ + p.rows * p.grid.rowZ];
  return {
    size: s,
    pitch: pitchOf(s),
    grid: p.grid,
    signX: p.signX,
    lontar,
    basket: right.board,
    gong: right.fixture,
    elder: left.fixture,
    signY: fixtureSignY(s),
    box,
    ground: groundOf(box, depths, p.grid, p.rows, 1.6),
    trees: true,
  };
}
