import { filter, flatMap, map, max, maxBy, some, sum } from "lodash-es";
import { pxPerUnit } from "./frame";
import { MILL_TALL, MILL_WIDE, PANEL, REFERENCE, sackY, screenOf, TEXT, TEXT_MIN, zFor, type Mill, type ScreenBox, type Shape } from "./layout";
import { panelOf, sackTexts } from "./text";
import type { BuildRound, Labels, Spec } from "./types";

/**
 * The arrangement of one level for one canvas shape: the text scale, the
 * spacing of bins and baskets (labels in two tiers when a row is crowded),
 * the order board beside the mill (wide) or in front of it (tall), and the
 * box the camera frames. Of all tried arrangements the planner keeps one
 * whose smallest letters reach the shape's target size on its reference
 * canvas, with the biggest pieces; failing that, the one with the largest letters.
 * Text widths come from `measure` (a label's world width at a text size).
 */

export type Measure = (text: string, size: number) => number;

export interface PanelShape {
  w: number;
  h: number;
  lines: number;
  inRow: boolean;
}

export interface Plan {
  shape: Shape;
  mill: Mill;
  /** Bakul tags sit on the bakul (tall canvases) instead of below it. */
  onBasket: boolean;
  ui: number;
  stagger: boolean;
  dxSack: number;
  dxBasket: number;
  houseDx: number;
  /** Height of one label tier on screen. */
  step: number;
  panel: PanelShape;
  panelAt: { x: number; y: number; z: number };
  /** Half width of the mill rows (bins, baskets, sealed mills). */
  half: number;
  deck: { x0: number; x1: number; z0: number; z1: number };
  box: ScreenBox;
  px: number;
}

/** Label height above a sack (centre), for a tier. */
export const sackLabelY = (m: Mill, ui: number, tier: number) => sackY(m) + 0.56 + ((TEXT.item * ui) / 2 + tier * TEXT.item * ui * 1.12) / 0.8165;
/** Label height of a bakul tag (centre): on the bakul's front, or below the floor line. */
export const basketLabelY = (ui: number, tier: number, onBasket: boolean) =>
  onBasket ? 0.22 - (tier * TEXT.item * ui * 1.12) / 0.8165 : -0.2 - ((TEXT.item * ui) / 2 + tier * TEXT.item * ui * 1.12) / 0.8165;
/** How far in front of its bakul a tag stands, and how far in front of the bakul row the sealed mills stand. */
export const BASKET_LABEL_DZ = 0.45;
export const HOUSE_DZ = 0.3;

export function arrangePlan(spec: Spec, labels: Labels, measure: Measure, shape: Shape, ui: number, stagger: boolean, inRow: boolean): Plan {
  const widest = (texts: string[], size: number) => max(map(texts, (t) => measure(t, size))) ?? 0;
  const rounds = spec.rounds;
  const builds = filter(rounds, (r): r is BuildRound => r.kind === "build");
  const step = TEXT.item * ui * 1.12;
  const gap = 0.18;
  const spacing = (w: number, least: number) => Math.max(least, stagger ? (w + gap) / 2 + 0.06 : w + gap);
  const sackW = widest(flatMap(rounds, (r) => sackTexts(r, labels)), TEXT.item) * ui;
  const basketW = widest(flatMap(builds, (r) => r.baskets), TEXT.item) * ui;
  const nS = max(map(rounds, (r) => r.sacks.length)) ?? 1;
  const nB = max(map(builds, (r) => r.baskets.length)) ?? 0;
  const dxSack = spacing(sackW, 1.1);
  const dxBasket = spacing(basketW, 1.0);
  const houseDx = some(rounds, (r) => r.kind === "compare") ? 1.25 : 0;
  const houses = some(rounds, (r) => r.kind !== "build") ? houseDx + 0.85 : 0;
  const half = Math.max(((nS - 1) / 2) * dxSack + Math.max(sackW / 2, 0.45), nB ? ((nB - 1) / 2) * dxBasket + Math.max(basketW / 2, 0.5) : 0, houses);
  const tall = shape !== "wide";
  const mill = tall ? MILL_TALL : MILL_WIDE;
  const { rowZ } = mill;
  const top = screenOf(0, sackLabelY(mill, ui, stagger ? 1 : 0), -rowZ).sy + (TEXT.item * ui) / 2;
  const basketBottom = nB ? screenOf(0, basketLabelY(ui, stagger ? 1 : 0, tall), rowZ + BASKET_LABEL_DZ).sy - (TEXT.item * ui) / 2 : 9;
  const bottom = Math.min(basketBottom, nB ? screenOf(0, 0, rowZ + 0.45).sy : 9, houses ? screenOf(0, 0, rowZ + HOUSE_DZ + 0.6).sy : 9);

  const contents = map(rounds, (r) => panelOf(r, labels));
  const rowW = max(map(contents, (c) => sum(map(c.buttons, (b) => measure(b.text, TEXT.button))) + 0.16 * (c.buttons.length - 1))) ?? 0;
  const stackW = widest(flatMap(contents, (c) => map(c.buttons, "text")), TEXT.button);
  const lines = max(map(contents, (c) => c.lines.length)) ?? 0;
  const btnRows = inRow ? 1 : (max(map(contents, (c) => c.buttons.length)) ?? 1);
  const w = Math.max(widest(map(contents, "title"), TEXT.title) + 0.3, widest(flatMap(contents, "lines"), TEXT.line), inRow ? rowW : stackW) + 0.5;
  const h = PANEL.pad + lines * PANEL.row + btnRows * PANEL.btn + PANEL.pad * 0.6;
  const reach = (h + 0.36) * ui;
  const panelAt = tall
    ? { x: 0, y: 0, z: zFor(reach, bottom - 0.3) }
    : { x: half + 0.55 + (w * ui) / 2, y: 0, z: zFor(reach / 2, (top + bottom) / 2) };
  const pTop = screenOf(0, reach, panelAt.z).sy;
  const pBottom = screenOf(0, 0, panelAt.z).sy;
  const box = {
    sx0: Math.min(-half, panelAt.x - (w * ui) / 2),
    sx1: Math.max(half, panelAt.x + (w * ui) / 2),
    sy0: Math.min(bottom, pBottom),
    sy1: Math.max(top, pTop),
  };
  const deck = { x0: box.sx0 - 0.7, x1: box.sx1 + 0.7, z0: -rowZ - 1.0, z1: Math.max(rowZ + 1.1, panelAt.z + 0.7) };
  const ref = REFERENCE[shape];
  const px = (2 / 3) * TEXT_MIN * ui * pxPerUnit(box, ref.w, ref.h);
  return { shape, mill, onBasket: tall, ui, stagger, dxSack, dxBasket, houseDx, step, panel: { w, h, lines, inRow }, panelAt, half, deck, box, px };
}

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4];
const known = new WeakMap<Spec, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(spec: Spec, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(spec) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const tried = flatMap(SCALES, (u) => flatMap([false, true], (st) => map([false, true], (row) => arrangePlan(spec, labels, measure, shape, u, st, row))));
  const target = REFERENCE[shape].px;
  const plenty = filter(tried, (p) => p.px >= target);
  // Enough letters: keep the biggest pieces (the least text scale gives the most pixels per unit), straight rows first, then the larger letters.
  const plan = plenty.length
    ? (maxBy(plenty, (p) => -p.ui - (p.stagger ? 0.05 : 0) + p.px * 0.001) ?? plenty[0])
    : (maxBy(tried, "px") ?? tried[0]);
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}
