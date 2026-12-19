import { floor } from "lodash-es";
import { columnsOf, type Board, type Plan } from "./plan";
import { heightAt, K } from "./punden";

/**
 * Where the pieces of a slip board go (in the board's own frame, which
 * stands at the board's depth): its plank (bottom-anchored block), its title
 * and every slip, in rows read left to right.
 */

export interface BoardSpots {
  readonly plank: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly title: { readonly x: number; readonly y: number; readonly z: number };
  /** Where slip i of n goes; `widest` is the widest of the slips shown. */
  readonly spot: (index: number, n: number, widest: number) => { readonly x: number; readonly y: number };
}

/** Slips sit 0.12 in front of the plank. */
export function boardSpots(plan: Plan, board: Board): BoardSpots {
  const { titleY, bottom, left, width, gridTop } = board;
  const zs = board.z + 0.12;
  const top = titleY + plan.size / 2 + 0.08;
  const height = (top - bottom) / K;
  return {
    plank: { x: left + width / 2, y: heightAt((top + bottom) / 2, board.z) - height / 2, w: width + 0.2, h: height },
    title: { x: left + width / 2, y: heightAt(titleY, zs), z: 0.12 },
    spot: (index, n, widest) => {
      const cell = widest + 0.12;
      const cols = columnsOf(n, cell, width);
      const x0 = left + (width - cols * cell) / 2;
      return { x: x0 + ((index % cols) + 0.5) * cell, y: heightAt(gridTop - (floor(index / cols) + 0.5) * plan.pitch, zs) };
    },
  };
}
