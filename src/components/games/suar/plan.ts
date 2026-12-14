import { chunk, filter, flatMap, map, max, maxBy, some, sum } from "lodash-es";
import { pxPerUnit } from "./frame";
import { APPROACH, PANEL, REFERENCE, screenOf, TAG_Y, TEXT, TEXT_MIN, zFor, type ScreenBox, type Shape } from "./layout";
import { boatTag, closeButton, dialOf, ruleMode, type PanelButton } from "./text";
import type { Labels, Spec } from "./types";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * channel spacing, and the watch desk beside the channels (wide) or in
 * front of them (tall): the book grid (signal names in one or two tiers),
 * the message and close button or the lamp's buttons in one or two rows,
 * and the box the camera frames. Of all tried arrangements the planner
 * keeps one whose letters reach the shape's target size on its reference
 * canvas with the biggest pieces; failing that, the one with the largest letters.
 */

export type Measure = (text: string, size: number) => number;

export interface Grid {
  headW: number;
  colW: number;
  w: number;
  stagger: boolean;
}

export interface Desk {
  w: number;
  h: number;
  lines: number;
  notes: number;
  grid: Grid | null;
  replies: number;
  btnRows: number;
}

export interface Plan {
  shape: Shape;
  ui: number;
  approach: number;
  dxLane: number;
  half: number;
  desk: Desk;
  deskAt: { x: number; y: number; z: number };
  box: ScreenBox;
  px: number;
}

/** Heights of the desk's parts (desk units, measured up from the board's foot). */
export const deskRows = (d: Desk) => {
  const foot = PANEL.pad * 0.6;
  const bottom = foot + Math.max(d.notes ? d.notes * PANEL.row + PANEL.btn : 0, d.btnRows * PANEL.btn);
  const headH = d.grid ? (d.grid.stagger ? PANEL.row * 1.7 : PANEL.row) : 0;
  const gridTop = d.grid ? bottom + PANEL.row * (d.replies + 1) + headH : bottom;
  return { foot, bottom, headH, gridTop, statusY: bottom + PANEL.row / 2 };
};

/** Every set of buttons the desk can show tonight. */
const buttonSets = (spec: Spec, labels: Labels): PanelButton[][] => [
  [closeButton(labels)],
  dialOf(spec, labels, false),
  ...(some(spec.boats, "reverse") ? [dialOf(spec, labels, true)] : []),
];

export function arrangePlan(spec: Spec, labels: Labels, measure: Measure, shape: Shape, ui: number, btnRows: number, stagger: boolean): Plan {
  const widest = (texts: string[], size: number) => max(map(texts, (t) => measure(t, size))) ?? 0;
  const rowW = (bs: PanelButton[]) => sum(map(bs, (b) => measure(b.text, TEXT.button))) + PANEL.gap * (bs.length - 1);
  const tall = shape !== "wide";
  const approach = tall ? APPROACH.tall : APPROACH.wide;
  const tagW = widest(map(spec.boats, (b) => boatTag(spec, labels, b)), TEXT.item) * ui;
  const dxLane = Math.max(1.3, tagW + 0.3);
  const half = ((spec.lanes - 1) / 2) * dxLane + Math.max(tagW / 2, 0.7);

  const sigW = widest(spec.signals, TEXT.item) + 0.1;
  const grid = ruleMode(spec)
    ? null
    : (() => {
        const headW = widest(spec.replies, TEXT.item) + 0.14;
        const colW = Math.max(PANEL.cell + 0.16, stagger ? sigW / 2 + 0.06 : sigW);
        return { headW, colW, w: headW + spec.signals.length * colW, stagger };
      })();
  const btnW = max(flatMap(buttonSets(spec, labels), (set) => map(chunk(set, Math.ceil(set.length / btnRows)), rowW))) ?? 0;
  const lines = spec.rule?.length ?? 0;
  const w =
    Math.max(widest([spec.title], TEXT.title) + 0.3, widest([...(spec.rule ?? []), ...(spec.notes ?? [])], TEXT.line), grid?.w ?? 0, btnW) + 0.5;
  const desk: Desk = { w, h: 0, lines, notes: spec.notes?.length ?? 0, grid, replies: spec.replies.length, btnRows };
  desk.h = deskRows(desk).gridTop + lines * PANEL.row + PANEL.pad;

  const top = screenOf(0, TAG_Y, 0).sy + (TEXT.item * ui) / 2;
  const bottom = screenOf(0, -0.1, approach + 0.55).sy;
  const reach = (desk.h + 0.4) * ui;
  const deskAt = tall
    ? { x: 0, y: 0, z: zFor(reach, bottom - 0.3) }
    : { x: half + 0.6 + (w * ui) / 2, y: 0, z: zFor(reach / 2, (top + bottom) / 2) };
  const box = {
    sx0: Math.min(-half, deskAt.x - (w * ui) / 2),
    sx1: Math.max(half, deskAt.x + (w * ui) / 2),
    sy0: Math.min(bottom, screenOf(0, 0, deskAt.z).sy),
    sy1: Math.max(top, screenOf(0, reach, deskAt.z).sy),
  };
  const ref = REFERENCE[shape];
  const px = (2 / 3) * TEXT_MIN * ui * pxPerUnit(box, ref.w, ref.h);
  return { shape, ui, approach, dxLane, half, desk, deskAt, box, px };
}

const SCALES = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4];
const known = new WeakMap<Spec, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(spec: Spec, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(spec) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const tried = flatMap(SCALES, (u) => flatMap([1, 2], (rows) => map([false, true], (st) => arrangePlan(spec, labels, measure, shape, u, rows, st))));
  const target = REFERENCE[shape].px;
  const plenty = filter(tried, (p) => p.px >= target);
  // Enough letters: keep the biggest pieces (the least text scale), straight rows first, then the larger letters.
  const penalty = (p: Plan) => (p.desk.btnRows - 1) * 0.05 + (p.desk.grid?.stagger ? 0.05 : 0);
  const plan = plenty.length ? (maxBy(plenty, (p) => -p.ui - penalty(p) + p.px * 0.001) ?? plenty[0]) : (maxBy(tried, "px") ?? tried[0]);
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}
