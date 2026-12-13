import { floor } from "lodash-es";
import { slipColumns, slipSpot, SLIP_DY, SLIP_ROWS, SLIP_TOP } from "./layout";
import { columnsOf, heightAt, K, type Panel, type Plan } from "./portrait";

/**
 * Where the pieces of a slip board go (in the board's own frame): its plank
 * (bottom-anchored block), its title and every slip. Landscape boards stand
 * beside the punden with slips in columns of five; portrait boards fill a
 * band above it, slips in rows read left to right.
 */

export interface BoardSpots {
  plank: { x: number; y: number; w: number; h: number };
  title: { x: number; y: number; z: number };
  /** Where slip i of n goes; `widest` is the widest of the slips shown. */
  spot: (i: number, n: number, widest: number) => { x: number; y: number };
}

export function lontarSpots(slips: number): BoardSpots {
  const w = slipColumns(slips) * 1.5 + 0.3;
  const h = SLIP_ROWS * SLIP_DY + 0.35;
  return {
    plank: { x: 0, y: SLIP_TOP - h + 0.25, w, h },
    title: { x: 0, y: SLIP_TOP + 0.5, z: 0 },
    spot: (i, n) => slipSpot(i, n, 0),
  };
}

/** A board of the portrait band standing at depth `z` (slips sit 0.12 in front of it). */
export function bandSpots(plan: Plan, panel: Panel, z: number): BoardSpots {
  const zs = z + 0.12;
  const top = plan.titleY + plan.size / 2 + 0.08;
  const bottom = plan.panelBottom;
  const h = (top - bottom) / K;
  return {
    plank: { x: panel.left + panel.width / 2, y: heightAt((top + bottom) / 2, z) - h / 2, w: panel.width + 0.2, h },
    title: { x: panel.left + panel.width / 2, y: heightAt(plan.titleY, zs), z: 0.12 },
    spot: (i, n, widest) => {
      const cell = widest + 0.12;
      const cols = columnsOf(n, cell, panel.width);
      const x0 = panel.left + (panel.width - cols * cell) / 2;
      return { x: x0 + ((i % cols) + 0.5) * cell, y: heightAt(plan.gridTop - (floor(i / cols) + 0.5) * plan.pitch, zs) };
    },
  };
}
