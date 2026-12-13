import { map, times } from "lodash-es";
import { layoutOf, metricsOf, queueOf, ROW_GAP, type Plan } from "./arrange";
import type { Layout } from "./layout";
import { boardGrid, serviceStacks, type Measure } from "./portrait-parts";
import type { Labels, Spec } from "./types";

/**
 * The village arranged for portrait canvases, in screen units from the top
 * down: the notice board across the top, the houses in rows of three, the
 * stone stair, the elder, the thatcher and the crier stacked in the free
 * cells of the last row (or in a row of their own), and the gate queue along
 * the front. The hillside is left out.
 */
export function makePhoneLayout(spec: Spec, labels: Labels, ui: number, measure: Measure): Layout {
  const cols = Math.min(3, spec.plots);
  const stacks = serviceStacks(spec, labels, ui, measure);
  const m = metricsOf(spec, labels, ui, measure, stacks.width);
  const board = boardGrid(spec, labels, ui, measure, cols * m.cell);
  const houseRows = Math.ceil(spec.plots / cols);
  const free = houseRows * cols - spec.plots;
  const rowTops = times(houseRows, (j) => -board.height - ROW_GAP - j * (m.signTop - m.cellBottom + ROW_GAP));
  const lastTop = rowTops[houseRows - 1] ?? 0;
  const houseBottom = lastTop - m.signTop + m.cellBottom;
  const cellX = (c: number) => (c - (cols - 1) / 2) * m.cell;
  const spare = free || cols;
  const service = stacks.place(map(times(spare), (k) => cellX(cols - spare + k)), free ? lastTop : houseBottom - ROW_GAP);
  // The queue's head stands under the stair's cell (right) and runs left.
  const qRight = (cols * m.cell) / 2 - 0.1 - m.nameW / 2;
  const queue = queueOf(m, qRight, -1, cols * m.cell - 0.2, Math.min(houseBottom, service.bottom) - ROW_GAP);
  const width = Math.max(cols * m.cell, board.width);
  const plan: Plan = {
    plot: (i) => ({ sx: cellX(i % cols), sy: (rowTops[Math.floor(i / cols)] ?? 0) - m.signTop }),
    board: { sx: 0, sy: -board.height - board.base },
    grid: board.grid,
    service,
    queue,
    box: { sx0: -width / 2, sx1: width / 2, sy0: queue.bottom, sy1: 0 },
    hill: false,
  };
  return layoutOf(spec, m, plan, stacks);
}
