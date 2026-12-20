import { floor } from "lodash-es";
import { columnsOf, type Board, type Plan } from "./plan";
import { heightAt, HEIGHT_FACTOR } from "./punden";

/**
 * Where the pieces of a slip board go (in the board's own frame, which
 * stands at the board's depth): its plank (bottom-anchored block), its title
 * and every slip, in rows read left to right.
 */

export interface BoardSpots {
  readonly plank: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  readonly title: { readonly x: number; readonly y: number; readonly z: number };
  /** Where slip i of n goes; `widest` is the widest of the slips shown. */
  readonly spot: (index: number, slipCount: number, widest: number) => { readonly x: number; readonly y: number };
}

/** Slips sit 0.12 in front of the plank. */
export function boardSpots(plan: Plan, board: Board): BoardSpots {
  const { titleY, bottom, left, width, gridTop } = board;
  const zValues = board.z + 0.12;
  const top = titleY + plan.size / 2 + 0.08;
  const height = (top - bottom) / HEIGHT_FACTOR;
  return {
    plank: { x: left + width / 2, y: heightAt((top + bottom) / 2, board.z) - height / 2, width: width + 0.2, height },
    title: { x: left + width / 2, y: heightAt(titleY, zValues), z: 0.12 },
    spot: (index, slipCount, widest) => {
      const cell = widest + 0.12;
      const columns = columnsOf(slipCount, cell, width);
      const x0 = left + (width - columns * cell) / 2;
      return {
        x: x0 + ((index % columns) + 0.5) * cell,
        y: heightAt(gridTop - (floor(index / columns) + 0.5) * plan.pitch, zValues),
      };
    },
  };
}
