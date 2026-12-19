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
  readonly w: number;
  readonly h: number;
  readonly lines: number;
  readonly isInRow: boolean;
}

export interface Plan {
  readonly shape: Shape;
  readonly mill: Mill;
  /** Bakul tags sit on the bakul (tall canvases) instead of below it. */
  readonly isOnBasket: boolean;
  readonly ui: number;
  readonly isStagger: boolean;
  readonly dxSack: number;
  readonly dxBasket: number;
  readonly houseDx: number;
  /** Height of one label tier on screen. */
  readonly step: number;
  readonly panel: PanelShape;
  readonly panelAt: { readonly x: number; readonly y: number; readonly z: number };
  /** Half width of the mill rows (bins, baskets, sealed mills). */
  readonly half: number;
  readonly deck: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
  readonly box: ScreenBox;
  readonly px: number;
}

/** Label height above a sack (centre), for a tier. */
export const sackLabelY = (mill: Mill, ui: number, tier: number) => sackY(mill) + 0.56 + ((TEXT.item * ui) / 2 + tier * TEXT.item * ui * 1.12) / 0.8165;
/** Label height of a bakul tag (centre): on the bakul's front, or below the floor line. */
export const basketLabelY = (ui: number, tier: number, isOnBasket: boolean) =>
  isOnBasket ? 0.22 - (tier * TEXT.item * ui * 1.12) / 0.8165 : -0.2 - ((TEXT.item * ui) / 2 + tier * TEXT.item * ui * 1.12) / 0.8165;
/** How far in front of its bakul a tag stands, and how far in front of the bakul row the sealed mills stand. */
export const BASKET_LABEL_DZ = 0.45;
export const HOUSE_DZ = 0.3;

export function arrangePlan(spec: Spec, labels: Labels, measure: Measure, shape: Shape, ui: number, isStagger: boolean, isInRow: boolean): Plan {
  const widest = (texts: string[], size: number) => max(map(texts, (text) => measure(text, size))) ?? 0;
  const { rounds } = spec;
  const builds = filter(rounds, (round): round is BuildRound => round.kind === "build");
  const step = TEXT.item * ui * 1.12;
  const gap = 0.18;
  const spacing = (width: number, least: number) => Math.max(least, isStagger ? (width + gap) / 2 + 0.06 : width + gap);
  const sackW = widest(flatMap(rounds, (round) => sackTexts(round, labels)), TEXT.item) * ui;
  const basketW = widest(flatMap(builds, ({ baskets }) => baskets), TEXT.item) * ui;
  const nS = max(map(rounds, ({ sacks }) => sacks.length)) ?? 1;
  const nB = max(map(builds, ({ baskets }) => baskets.length)) ?? 0;
  const dxSack = spacing(sackW, 1.1);
  const dxBasket = spacing(basketW, 1.0);
  const houseDx = some(rounds, ({ kind }) => kind === "compare") ? 1.25 : 0;
  const houses = some(rounds, ({ kind }) => kind !== "build") ? houseDx + 0.85 : 0;
  const half = Math.max(((nS - 1) / 2) * dxSack + Math.max(sackW / 2, 0.45), nB ? ((nB - 1) / 2) * dxBasket + Math.max(basketW / 2, 0.5) : 0, houses);
  const isTall = shape !== "wide";
  const mill = isTall ? MILL_TALL : MILL_WIDE;
  const { rowZ } = mill;
  const top = screenOf(0, sackLabelY(mill, ui, isStagger ? 1 : 0), -rowZ).sy + (TEXT.item * ui) / 2;
  const basketBottom = nB ? screenOf(0, basketLabelY(ui, isStagger ? 1 : 0, isTall), rowZ + BASKET_LABEL_DZ).sy - (TEXT.item * ui) / 2 : 9;
  const bottom = Math.min(basketBottom, nB ? screenOf(0, 0, rowZ + 0.45).sy : 9, houses ? screenOf(0, 0, rowZ + HOUSE_DZ + 0.6).sy : 9);

  const contents = map(rounds, (round) => panelOf(round, labels));
  const rowW = max(map(contents, (panelContent) => sum(map(panelContent.buttons, ({ text }) => measure(text, TEXT.button))) + 0.16 * (panelContent.buttons.length - 1))) ?? 0;
  const stackW = widest(flatMap(contents, ({ buttons }) => map(buttons, "text")), TEXT.button);
  const lines = max(map(contents, ({ lines }) => lines.length)) ?? 0;
  const btnRows = isInRow ? 1 : (max(map(contents, ({ buttons }) => buttons.length)) ?? 1);
  const w = Math.max(widest(map(contents, "title"), TEXT.title) + 0.3, widest(flatMap(contents, "lines"), TEXT.line), isInRow ? rowW : stackW) + 0.5;
  const height = PANEL.pad + lines * PANEL.row + btnRows * PANEL.btn + PANEL.pad * 0.6;
  const reach = (height + 0.36) * ui;
  const panelAt = isTall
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
  return { shape, mill, isOnBasket: isTall, ui, isStagger, dxSack, dxBasket, houseDx, step, panel: { w, h: height, lines, isInRow }, panelAt, half, deck, box, px };
}

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4];
const known = new WeakMap<Spec, Partial<Record<Shape, Plan>>>();

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(spec: Spec, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(spec) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const tried = flatMap(SCALES, (u) => flatMap([false, true], (isStone) => map([false, true], (isRow) => arrangePlan(spec, labels, measure, shape, u, isStone, isRow))));
  const target = REFERENCE[shape].px;
  const plenty = filter(tried, ({ px }) => px >= target);
  // Enough letters: keep the biggest pieces (the least text scale gives the most pixels per unit), straight rows first, then the larger letters.
  const plan = plenty.length
    ? (maxBy(plenty, ({ ui, isStagger, px }) => -ui - (isStagger ? 0.05 : 0) + px * 0.001) ?? plenty[0])
    : (maxBy(tried, "px") ?? tried[0]);
  known.set(spec, { ...mine, [shape]: plan });
  return plan;
}
