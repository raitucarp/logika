import { flatMap, map, max, min, sortBy } from "lodash-es";
import type { Grid, Room } from "./layout";
import type { Measures } from "./measure";
import { boardAt, boardHeight, fixtureAt, pitchOf, rowsOf, widthsOf, type Board, type Box, type Ground, type Plan } from "./plan";
import { fixtureDrop, fixtureSignY, pundenAt } from "./punden";

/**
 * The portrait composition (phones, tablets held upright): the lontar and the
 * basket in a band above the punden, the yard below it, then the elder and
 * the gong in a row at the bottom.
 */

const GAP = 0.3;

/** Hill under the whole composition (`margin` wider, from the farthest to the nearest depth) and paving under the yard rows. */
export function groundOf(box: Box, depths: number[], grid: Grid, rows: number, margin = 0.4): Ground {
  const { perRow, sx, yardZ, rowZ } = grid;
  const { sx0, sx1 } = box;
  const half = (perRow * sx) / 2 + 0.3;
  return {
    hill: [sx0 - margin, sx1 + margin, (min(depths) ?? 0) - 0.6, (max(depths) ?? 0) + 0.7],
    yard: [-half, half, yardZ - 0.55, yardZ + (rows - 1) * rowZ + 0.55],
  };
}

/** Widths of the lontar and the basket side by side: fewest rows that fit `avail`, then the narrowest. */
function band(measures: Measures, s: number, avail: number) {
  const { basketTitle, lontarTitle } = measures;
  const basketWidths = measures.basket.length > 0 ? widthsOf(measures.basket, s, basketTitle) : [0];
  const options = flatMap(widthsOf(measures.lontar, s, lontarTitle), (wl) =>
    map(basketWidths, (wb) => ({
      wl,
      wb,
      rows: Math.max(rowsOf(measures.lontar, s, wl), wb > 0 ? rowsOf(measures.basket, s, wb) : 0),
      width: wl + (wb > 0 ? GAP + wb : 0),
    }))
  );
  const fitting = options.filter(({ width }) => width <= avail);
  return sortBy(fitting.length ? fitting : options, ["rows", "width"])[0];
}

/** The tall composition for labels `s` world units high, with `avail` units of width. */
export function tallAt(measures: Measures, room: Room, s: number, avail: number): Plan {
  const punden = pundenAt(measures, room, s, avail);
  const cx = (punden.x0 + punden.x1) / 2;
  const signsY = punden.bottom - 0.15 - s / 2;
  const elderW = Math.max(0.75, measures.elder * s);
  const gongW = Math.max(1.05, measures.gong * s);
  const rowW = Math.max(elderW + GAP + gongW, punden.x1 - punden.x0);
  const elder = fixtureAt(s, cx - rowW / 2 + elderW / 2, signsY);
  const gong = fixtureAt(s, cx + rowW / 2 - gongW / 2, signsY);

  const b = band(measures, s, avail);
  const top = punden.top + 0.15 + boardHeight(s, b.rows);
  const z = punden.backZ - 0.5;
  const left = cx - b.width / 2;
  const lontar: Board = boardAt(s, left, b.wl, b.rows, top, z);
  const basket: Board | null = b.wb > 0 ? boardAt(s, left + b.wl + GAP, b.wb, b.rows, top, z) : null;
  const box: Box = {
    sx0: min([punden.x0, cx - rowW / 2, left]) ?? punden.x0,
    sx1: max([punden.x1, cx + rowW / 2, left + b.width]) ?? punden.x1,
    sy0: signsY - fixtureDrop(s),
    sy1: top,
  };
  return {
    size: s,
    pitch: pitchOf(s),
    grid: punden.grid,
    signX: punden.signX,
    lontar,
    basket,
    gong,
    elder,
    signY: fixtureSignY(s),
    box,
    ground: groundOf(box, [z, gong.z], punden.grid, punden.rows),
    hasTrees: false,
  };
}
