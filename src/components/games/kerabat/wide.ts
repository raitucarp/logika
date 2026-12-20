import { layoutOf, metricsOf, queueOf, GAP, ROW_GAP, type Plan } from "./arrange";
import type { Layout } from "./layout";
import { boardGrid, serviceStacks, type Measure } from "./portrait-parts";
import type { Labels, Specification } from "./types";

/**
 * The village arranged for wide canvases: the houses in one row across the
 * plaza with the hillside behind, the notice board standing to their right
 * (as many columns as keep it no taller than a house), and along the front
 * the thatcher, the elder, the crier and the stone stair stacked in two
 * corners at the left, with the gate queue running right from the stair.
 */
export function makeWideLayout(specification: Specification, labels: Labels, ui: number, measure: Measure): Layout {
  const { plots } = specification;
  const stacks = serviceStacks(specification, labels, ui, measure);
  const metrics = metricsOf(specification, labels, ui, measure, 0);
  const housesWidth = plots * metrics.cell;
  const cellHeight = metrics.signTop - metrics.cellBottom;
  const board = boardGrid(specification, labels, ui, measure, Infinity, cellHeight);
  const left = -housesWidth / 2;
  const boardX = housesWidth / 2 + 2 * ROW_GAP + board.width / 2;
  const right = boardX + board.width / 2;
  const frontTop = Math.min(-cellHeight, -board.height) - ROW_GAP;
  const corner = stacks.width + 0.2;
  const service = stacks.place([left + corner / 2, left + 1.5 * corner], frontTop);
  const queueLeft = left + 2 * corner + GAP;
  const queue = queueOf(metrics, queueLeft + metrics.nameWidth / 2, 1, right - queueLeft, frontTop);
  const plan: Plan = {
    plot: (index) => ({ screenX: (index - (plots - 1) / 2) * metrics.cell, screenY: -metrics.signTop }),
    board: { screenX: boardX, screenY: -board.height - board.base },
    grid: board.grid,
    service,
    queue,
    box: { screenX0: left, screenX1: right, screenY0: Math.min(queue.bottom, service.bottom), screenY1: 0 },
    isHill: true,
  };
  return layoutOf(specification, metrics, plan, stacks);
}
