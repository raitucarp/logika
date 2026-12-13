import { floor } from "lodash-es";
import { columnsOf, type Board, type Plan } from "./plan";
import { heightAt, K } from "./punden";

/**
 * Where the pieces of a slip board go (in the board's own frame, which
 * stands at the board's depth): its plank (bottom-anchored block), its title
 * and every slip, in rows read left to right.
 */

export interface BoardSpots {
  plank: { x: number; y: number; w: number; h: number };
  title: { x: number; y: number; z: number };
  /** Where slip i of n goes; `widest` is the widest of the slips shown. */
  spot: (i: number, n: number, widest: number) => { x: number; y: number };
}

/** Slips sit 0.12 in front of the plank. */
export function boardSpots(plan: Plan, board: Board): BoardSpots {
  const zs = board.z + 0.12;
  const top = board.titleY + plan.size / 2 + 0.08;
  const h = (top - board.bottom) / K;
  return {
    plank: { x: board.left + board.width / 2, y: heightAt((top + board.bottom) / 2, board.z) - h / 2, w: board.width + 0.2, h },
    title: { x: board.left + board.width / 2, y: heightAt(board.titleY, zs), z: 0.12 },
    spot: (i, n, widest) => {
      const cell = widest + 0.12;
      const cols = columnsOf(n, cell, board.width);
      const x0 = board.left + (board.width - cols * cell) / 2;
      return { x: x0 + ((i % cols) + 0.5) * cell, y: heightAt(board.gridTop - (floor(i / cols) + 0.5) * plan.pitch, zs) };
    },
  };
}
