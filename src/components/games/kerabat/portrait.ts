import { map, max, times } from "lodash-es";
import { SIGN_Y } from "./house";
import { at, RISE, SINK, type Layout } from "./layout";
import { boardGrid, serviceStacks, type Measure } from "./portrait-parts";
import { SIZE, txt } from "./sprites";
import { classOf } from "./text";
import { HOUSE_CAP, type Labels, type Spec } from "./types";

/**
 * The village rearranged for portrait phones, in screen units from the top
 * down: the notice board across the top, the houses in rows of three, the
 * stone stair, the elder, the thatcher and the crier stacked in the free
 * cells of the last row (or in a row of their own), and the gate queue along
 * the front. The villagers of a house stand in its yard with their name tags
 * in rows under the house sign. The hillside is left out.
 */

const GAP = 0.12;
const ROW_GAP = 0.14;
const YARD_D = 0.8;
const YARD_STEP = 0.4;
const QUEUE_STEP = 0.25;
/** Screen height of a villager figure (feet to hat). */
const BODY = 0.65;

export function makePhoneLayout(spec: Spec, labels: Labels, ui: number, measure: Measure): Layout {
  const cols = Math.min(3, spec.plots);
  const nameH = txt(SIZE.name, ui);
  const titleH = txt(SIZE.title, ui);
  const nameW = max(map(spec.villagers, (v) => measure(v, nameH))) ?? 1;
  const signW = max(map([...map(spec.villagers, (v) => classOf(labels, v)), labels.emptyHouse], (t) => measure(t, titleH))) ?? 1;
  const stakeW = measure(String(spec.plots), txt(SIZE.stake, ui));
  const stacks = serviceStacks(spec, labels, ui, measure);
  const cell = Math.max(2 * nameW + GAP, stakeW + GAP + signW, stacks.width) + 0.2;
  const per = Math.max(2, Math.floor((cell - 0.2 + GAP) / (nameW + GAP)));
  const yardRows = Math.ceil(HOUSE_CAP / per);
  const pitch = nameH + 0.06;

  // A house cell, relative to the house's ground point on screen: sign on top, tag rows under it, feet in front.
  const signTop = RISE * SIGN_Y + titleH / 2;
  const tagRow = (r: number) => RISE * SIGN_Y - titleH / 2 - 0.06 - nameH / 2 - r * pitch;
  const feet = (r: number) => -SINK * (YARD_D + r * YARD_STEP);
  const cellBottom = Math.min(feet(yardRows - 1) - 0.05, tagRow(yardRows - 1) - nameH / 2);

  const board = boardGrid(spec, labels, ui, measure, cols * cell);
  const houseRows = Math.ceil(spec.plots / cols);
  const free = houseRows * cols - spec.plots;
  const rowTops = times(houseRows, (j) => -board.height - ROW_GAP - j * (signTop - cellBottom + ROW_GAP));
  const houseBottom = (rowTops[houseRows - 1] ?? 0) - signTop + cellBottom;
  const stackTop = free ? (rowTops[houseRows - 1] ?? 0) : houseBottom - ROW_GAP;
  const cellX = (c: number) => (c - (cols - 1) / 2) * cell;
  const cellsFree = map(times(free || cols), (k) => cellX(cols - (free || cols) + k));
  const service = stacks.place(cellsFree, stackTop);
  // The queue zigzags over two rows, or more when the longest queue would not fit across.
  const longest = max([spec.gateCap ?? 0, spec.queue ?? spec.villagers.length, 1]) ?? 1;
  const qRows = Math.max(2, Math.ceil(((longest - 1) * (nameW + GAP)) / Math.max(nameW, cols * cell - 0.2 - nameW)));
  const qTop = Math.min(houseBottom, service.bottom) - ROW_GAP;
  const qTag = (r: number) => qTop - nameH / 2 - r * pitch;
  const qFront = qTag(qRows - 1) - nameH / 2 - BODY;
  const qFeet = (r: number) => qFront + (qRows - 1 - r) * QUEUE_STEP;
  const height = -(qFront - 0.1);
  const width = Math.max(cols * cell, board.width);

  // Ground point shown at a screen spot (the composition is centred on the origin).
  const shift = height / 2;
  const ground = (sx: number, sy: number) => at(sx, -(sy + shift) / SINK);
  const depth = (sy: number) => -(sy + shift) / SINK;
  const plotSx = (i: number) => cellX(i % cols);
  const plotSy = (i: number) => (rowTops[Math.floor(i / cols)] ?? 0) - signTop;
  const yardSpot = (k: number, n: number) => {
    const r = Math.floor(k / per);
    const inRow = Math.min(per, n - r * per);
    return { r, s: (k - r * per - (inRow - 1) / 2) * (nameW + GAP) };
  };
  const qRight = (cols * cell) / 2 - 0.1 - nameW / 2;
  const qStep = (nameW + GAP) / qRows;
  const boardGround = -board.height - board.base;

  return {
    plots: spec.plots,
    half: width / 2,
    plotS: plotSx,
    plot: (i) => ground(plotSx(i), plotSy(i)),
    slot: (i, k, n) => {
      const { r, s } = yardSpot(k, n);
      return ground(plotSx(i) + s, plotSy(i) + feet(r));
    },
    lift: (_i, k, n) => {
      const { r } = yardSpot(k, n);
      return (tagRow(r) - feet(r)) / RISE;
    },
    queue: (k) => ground(qRight - k * qStep, qFeet(k % qRows)),
    queueLift: (k) => (qTag(k % qRows) - qFeet(k % qRows)) / RISE,
    gate: ground(service.gate.sx, service.gate.sy),
    carpenter: ground(service.roof.sx, service.roof.sy),
    messenger: ground(service.news.sx, service.news.sy),
    elder: ground(service.elder.sx, service.elder.sy),
    board: ground(0, boardGround),
    s0: -width / 2 - 0.8,
    s1: width / 2 + 0.8,
    phone: {
      signAt: at((stakeW + GAP) / 2, 0, SIGN_Y),
      stakeAt: at(-cell / 2 + 0.15 + stakeW / 2, -0.4),
      stakeY: (RISE * SIGN_Y - SINK * 0.4) / RISE,
      board: board.grid,
      tags: stacks.tags,
      plaque: stacks.plaque,
      props: stacks.props,
      d0: depth(boardGround) - 1.2,
      d1: depth(qFront) + 1.6,
      lane: [depth(qFeet(0)) - 0.7, depth(qFront) + 0.7],
      box: { sx0: -width / 2, sx1: width / 2, sy0: -height / 2, sy1: height / 2 },
    },
  };
}
