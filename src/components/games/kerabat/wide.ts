import { layoutOf, metricsOf, queueOf, GAP, ROW_GAP, type Plan } from "./arrange";
import type { Layout } from "./layout";
import { boardGrid, serviceStacks, type Measure } from "./portrait-parts";
import type { Labels, Spec } from "./types";

/**
 * The village arranged for wide canvases: the houses in one row across the
 * plaza with the hillside behind, the notice board standing to their right
 * (as many columns as keep it no taller than a house), and along the front
 * the thatcher, the elder, the crier and the stone stair stacked in two
 * corners at the left, with the gate queue running right from the stair.
 */
export function makeWideLayout(spec: Spec, labels: Labels, ui: number, measure: Measure): Layout {
  const stacks = serviceStacks(spec, labels, ui, measure);
  const m = metricsOf(spec, labels, ui, measure, 0);
  const housesW = spec.plots * m.cell;
  const cellH = m.signTop - m.cellBottom;
  const board = boardGrid(spec, labels, ui, measure, Infinity, cellH);
  const left = -housesW / 2;
  const boardX = housesW / 2 + 2 * ROW_GAP + board.width / 2;
  const right = boardX + board.width / 2;
  const frontTop = Math.min(-cellH, -board.height) - ROW_GAP;
  const corner = stacks.width + 0.2;
  const service = stacks.place([left + corner / 2, left + 1.5 * corner], frontTop);
  const qLeft = left + 2 * corner + GAP;
  const queue = queueOf(m, qLeft + m.nameW / 2, 1, right - qLeft, frontTop);
  const plan: Plan = {
    plot: (i) => ({ sx: (i - (spec.plots - 1) / 2) * m.cell, sy: -m.signTop }),
    board: { sx: boardX, sy: -board.height - board.base },
    grid: board.grid,
    service,
    queue,
    box: { sx0: left, sx1: right, sy0: Math.min(queue.bottom, service.bottom), sy1: 0 },
    hill: true,
  };
  return layoutOf(spec, m, plan, stacks);
}
