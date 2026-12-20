import { flatMap, map, max, min, sortBy } from "lodash-es";
import type { Grid, Room } from "./layout";
import type { Measures } from "./measure";
import {
  boardAt,
  boardHeight,
  fixtureAt,
  pitchOf,
  rowsOf,
  widthsOf,
  type Board,
  type Box,
  type Ground,
  type Plan,
} from "./plan";
import { fixtureDrop, fixtureSignY, pundenAt } from "./punden";

interface IsWidthBelowAvailInput {
  width: number;
}

/**
 * The portrait composition (phones, tablets held upright): the lontar and the
 * basket in a band above the punden, the yard below it, then the elder and
 * the gong in a row at the bottom.
 */

const GAP = 0.3;

/** Hill under the whole composition (`margin` wider, from the farthest to the nearest depth) and paving under the yard rows. */
export function groundOf(box: Box, depths: number[], grid: Grid, rows: number, margin = 0.4): Ground {
  const { perRow, stoneSpacing, yardZ, rowZ } = grid;
  const { screenX0, screenX1 } = box;
  const half = (perRow * stoneSpacing) / 2 + 0.3;
  return {
    hill: [screenX0 - margin, screenX1 + margin, (min(depths) ?? 0) - 0.6, (max(depths) ?? 0) + 0.7],
    yard: [-half, half, yardZ - 0.55, yardZ + (rows - 1) * rowZ + 0.55],
  };
}

/** Widths of the lontar and the basket side by side: fewest rows that fit `avail`, then the narrowest. */
function band(measures: Measures, textSize: number, avail: number) {
  const { basketTitle, lontarTitle } = measures;
  const basketWidths = measures.basket.length > 0 ? widthsOf(measures.basket, textSize, basketTitle) : [0];
  const createOption = (lontarWidth: number) => {
    const createBandOption = (basketWidth: number) => ({
      lontarWidth,
      basketWidth,
      rows: Math.max(
        rowsOf(measures.lontar, textSize, lontarWidth),
        basketWidth > 0 ? rowsOf(measures.basket, textSize, basketWidth) : 0
      ),
      width: lontarWidth + (basketWidth > 0 ? GAP + basketWidth : 0),
    });
    return map(basketWidths, createBandOption);
  };
  const options = flatMap(widthsOf(measures.lontar, textSize, lontarTitle), createOption);
  const isWidthBelowAvail = ({ width }: IsWidthBelowAvailInput) => width <= avail;
  const fitting = options.filter(isWidthBelowAvail);
  return sortBy(fitting.length ? fitting : options, ["rows", "width"])[0];
}

/** The tall composition for labels `s` world units high, with `avail` units of width. */
export function tallAt(measures: Measures, room: Room, textSize: number, avail: number): Plan {
  const punden = pundenAt(measures, room, textSize, avail);
  const centerX = (punden.x0 + punden.x1) / 2;
  const signsY = punden.bottom - 0.15 - textSize / 2;
  const elderWidth = Math.max(0.75, measures.elder * textSize);
  const gongWidth = Math.max(1.05, measures.gong * textSize);
  const rowWidth = Math.max(elderWidth + GAP + gongWidth, punden.x1 - punden.x0);
  const elder = fixtureAt(textSize, centerX - rowWidth / 2 + elderWidth / 2, signsY);
  const gong = fixtureAt(textSize, centerX + rowWidth / 2 - gongWidth / 2, signsY);

  const slipBand = band(measures, textSize, avail);
  const top = punden.top + 0.15 + boardHeight(textSize, slipBand.rows);
  const z = punden.backZ - 0.5;
  const left = centerX - slipBand.width / 2;
  const lontar: Board = boardAt(textSize, left, slipBand.lontarWidth, slipBand.rows, top, z);
  const basket: Board | null =
    slipBand.basketWidth > 0
      ? boardAt(textSize, left + slipBand.lontarWidth + GAP, slipBand.basketWidth, slipBand.rows, top, z)
      : null;
  const box: Box = {
    screenX0: min([punden.x0, centerX - rowWidth / 2, left]) ?? punden.x0,
    screenX1: max([punden.x1, centerX + rowWidth / 2, left + slipBand.width]) ?? punden.x1,
    screenY0: signsY - fixtureDrop(textSize),
    screenY1: top,
  };
  return {
    size: textSize,
    pitch: pitchOf(textSize),
    grid: punden.grid,
    signX: punden.signX,
    lontar,
    basket,
    gong,
    elder,
    signY: fixtureSignY(textSize),
    box,
    ground: groundOf(box, [z, gong.z], punden.grid, punden.rows),
    hasTrees: false,
  };
}
