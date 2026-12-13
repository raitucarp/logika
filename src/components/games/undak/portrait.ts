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
export function groundOf(box: Box, depths: number[], g: Grid, rows: number, margin = 0.4): Ground {
  const half = (g.perRow * g.sx) / 2 + 0.3;
  return {
    hill: [box.sx0 - margin, box.sx1 + margin, (min(depths) ?? 0) - 0.6, (max(depths) ?? 0) + 0.7],
    yard: [-half, half, g.yardZ - 0.55, g.yardZ + (rows - 1) * g.rowZ + 0.55],
  };
}

/** Widths of the lontar and the basket side by side: fewest rows that fit `avail`, then the narrowest. */
function band(m: Measures, s: number, avail: number) {
  const basketWidths = m.basket.length > 0 ? widthsOf(m.basket, s, m.basketTitle) : [0];
  const options = flatMap(widthsOf(m.lontar, s, m.lontarTitle), (wl) =>
    map(basketWidths, (wb) => ({
      wl,
      wb,
      rows: Math.max(rowsOf(m.lontar, s, wl), wb > 0 ? rowsOf(m.basket, s, wb) : 0),
      width: wl + (wb > 0 ? GAP + wb : 0),
    }))
  );
  const fitting = options.filter((o) => o.width <= avail);
  return sortBy(fitting.length ? fitting : options, ["rows", "width"])[0];
}

/** The tall composition for labels `s` world units high, with `avail` units of width. */
export function tallAt(m: Measures, room: Room, s: number, avail: number): Plan {
  const p = pundenAt(m, room, s, avail);
  const cx = (p.x0 + p.x1) / 2;
  const signsY = p.bottom - 0.15 - s / 2;
  const elderW = Math.max(0.75, m.elder * s);
  const gongW = Math.max(1.05, m.gong * s);
  const rowW = Math.max(elderW + GAP + gongW, p.x1 - p.x0);
  const elder = fixtureAt(s, cx - rowW / 2 + elderW / 2, signsY);
  const gong = fixtureAt(s, cx + rowW / 2 - gongW / 2, signsY);

  const b = band(m, s, avail);
  const top = p.top + 0.15 + boardHeight(s, b.rows);
  const z = p.backZ - 0.5;
  const left = cx - b.width / 2;
  const lontar: Board = boardAt(s, left, b.wl, b.rows, top, z);
  const basket: Board | null = b.wb > 0 ? boardAt(s, left + b.wl + GAP, b.wb, b.rows, top, z) : null;
  const box: Box = {
    sx0: min([p.x0, cx - rowW / 2, left]) ?? p.x0,
    sx1: max([p.x1, cx + rowW / 2, left + b.width]) ?? p.x1,
    sy0: signsY - fixtureDrop(s),
    sy1: top,
  };
  return {
    size: s,
    pitch: pitchOf(s),
    grid: p.grid,
    signX: p.signX,
    lontar,
    basket,
    gong,
    elder,
    signY: fixtureSignY(s),
    box,
    ground: groundOf(box, [z, gong.z], p.grid, p.rows),
    trees: false,
  };
}
