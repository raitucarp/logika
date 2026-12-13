import { flatMap, floor, map, max, min, range, sortBy } from "lodash-es";
import type { Grid } from "./layout";
import type { Measures, Pack } from "./measure";

/**
 * The portrait (phone) composition, worked out on screen in the site's own
 * frame (screen x = local x, screen y = K·y − Q·z): the lontar and the basket
 * in a band above the punden, the yard below it, then the elder and the gong
 * in a row at the bottom. Every label has the same size `size`.
 */

export const K = 2 / Math.sqrt(6);
export const Q = 1 / Math.sqrt(3);
export const RISE = 0.34;
/** Gong and elder are drawn smaller on phones. */
export const BODY = 0.75;
const LIFT = 0.37;
const PANEL_GAP = 0.3;

export interface Room {
  width: number;
  terraces: number;
  stones: number;
}

/** A board of the band: its left edge and width on screen, and the most rows of slips any round needs. */
export interface Panel {
  left: number;
  width: number;
  rows: number;
}

export interface Box {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Screen y of a local point, and the local height that shows at screen y for depth z. */
export const screenY = (y: number, z: number) => K * y - Q * z;
export const heightAt = (sy: number, z: number) => (sy + Q * z) / K;

/** Slips of one round in a board `width` wide: as many columns of its widest slip as fit. */
export const columnsOf = (n: number, cell: number, width: number) => Math.max(1, Math.min(n, floor((width + 1e-6) / cell)));
const CELL_PAD = 0.12;

/** Rows a board `width` wide needs in its fullest round, and the widths worth trying (whole columns of some round). */
const rowsOf = (packs: Pack[], s: number, width: number) =>
  max(map(packs, (p) => Math.ceil(p.n / columnsOf(p.n, p.w * s + CELL_PAD, width)))) ?? 0;
const widthsOf = (packs: Pack[], s: number, title: number) =>
  map(flatMap(packs, (p) => map(range(1, p.n + 1), (c) => c * (p.w * s + CELL_PAD))), (w) => Math.max(w, title * s));

/** Widths of the lontar and the basket: fewest rows that fit the width, then the narrowest. */
function panels(m: Measures, s: number, avail: number) {
  const basketWidths = m.basket.length > 0 ? widthsOf(m.basket, s, m.basketTitle) : [0];
  const options = flatMap(widthsOf(m.lontar, s, m.lontarTitle), (wl) =>
    map(basketWidths, (wb) => ({
      wl,
      wb,
      rows: Math.max(rowsOf(m.lontar, s, wl), wb > 0 ? rowsOf(m.basket, s, wb) : 0),
      width: wl + (wb > 0 ? PANEL_GAP + wb : 0),
    }))
  );
  const fitting = options.filter((o) => o.width <= avail);
  const best = sortBy(fitting.length ? fitting : options, ["rows", "width"])[0];
  const lontar: Panel = { left: -best.width / 2, width: best.wl, rows: best.rows };
  const basket: Panel | null = best.wb > 0 ? { left: -best.width / 2 + best.wl + PANEL_GAP, width: best.wb, rows: best.rows } : null;
  return { lontar, basket, rows: best.rows, width: best.width };
}

/** The whole composition for labels of `size` world units, with `avail` units of width. */
export function planAt(m: Measures, room: Room, size: number, avail: number) {
  const s = size;
  const sx = Math.max(1, m.stone * s + 0.14);
  // A terrace step must hold one row of text.
  const depth = Math.max(0.8, (s + 0.12 - K * RISE) / Q);
  // Stones grow to fill their slot and their step (labels set the slot width).
  const body = Math.min(1.8, Math.max(1, Math.min((sx - 0.25) / 0.5, (depth - 0.2) / 0.5)));
  const length = Math.max(room.width, 2) * sx + 0.6;
  const labelY = 0.4 * body + 0.06 + (s / 2 + 0.03) / K;
  const tagY = labelY + (s + 0.06) / K;
  const stand = (k: number) => k * RISE + 0.06;
  const zT = -(room.terraces - 1) * depth;
  const signW = m.sign * s;
  const [left, right] = [-length / 2 - 0.08 - signW, length / 2];
  const cx = (left + right) / 2;
  // The comparison sign joins the name on phones, so the held stone's name is the highest text.
  const pundenTop = screenY(stand(room.terraces) + LIFT + labelY, zT) + s / 2;

  const rows = Math.ceil(room.stones / Math.min(room.stones, Math.max(1, floor(avail / sx))));
  const perRow = Math.ceil(room.stones / rows);
  const signBottom = screenY(stand(1) + 0.1, 0) - s / 2;
  const yardZ = Math.max(depth / 2 + 0.36 * body + 0.1, (screenY(0.06 + labelY, 0) + s / 2 - signBottom + 0.06) / Q);
  const rowZ = Math.max(0.75 * body + 0.05, (s + 0.1) / Q);
  const yardBottom = screenY(0, yardZ + (rows - 1) * rowZ + 0.3 * body);

  const signY = 1.35 * BODY + (s / 2 + 0.05) / K;
  const bottomZ = (screenY(signY, 0) + s / 2 - yardBottom + 0.15) / Q;
  const bandBottom = screenY(0, bottomZ + 0.3);
  const elderW = Math.max(0.75, m.elder * s);
  const gongW = Math.max(1.05, m.gong * s);
  const rowW = Math.max(elderW + PANEL_GAP + gongW, right - left);

  const band = panels(m, s, avail);
  const pitch = s + 0.08;
  const panelBottom = pundenTop + 0.15;
  const gridTop = panelBottom + 0.1 + band.rows * pitch;
  const titleY = gridTop + 0.06 + s / 2;
  const yardHalf = (perRow * sx) / 2;
  const box: Box = {
    sx0: min([left, -yardHalf, cx - rowW / 2, cx - band.width / 2]) ?? left,
    sx1: max([right, yardHalf, cx + rowW / 2, cx + band.width / 2]) ?? right,
    sy0: bandBottom,
    sy1: titleY + s / 2 + 0.1,
  };
  const grid: Grid = { sx, depth, rise: RISE, yardZ, rowZ, perRow, labelY, tagY, body };
  return {
    size: s,
    grid,
    signX: -length / 2 - 0.08 - signW / 2,
    lontar: { ...band.lontar, left: band.lontar.left + cx },
    basket: band.basket ? { ...band.basket, left: band.basket.left + cx } : null,
    pitch,
    panelBottom,
    gridTop,
    titleY,
    bottomZ,
    signY,
    elderX: cx - rowW / 2 + elderW / 2,
    gongX: cx + rowW / 2 - gongW / 2,
    box,
  };
}

export type Plan = ReturnType<typeof planAt>;
