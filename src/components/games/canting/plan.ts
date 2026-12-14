import { flatMap, map, maxBy, range } from "lodash-es";
import { pxPerUnit } from "./frame";
import { DEPTH, REFERENCE, TEXT_MIN, UP, letterPx, textFor, type ScreenBox, type Shape } from "./look";
import { frameLook, placedBox, type FrameLook } from "./plan-frame";
import { panelBox, panelLook, type PanelLook } from "./plan-panel";
import { clothOf, type SessionState } from "./state";
import type { ClothSpec, Labels, Spec } from "./types";

export type { PanelLook } from "./plan-panel";

/**
 * The arrangement of one step for one canvas shape: wide canvases stand the
 * papan right of the gawangan (a twin gawangan beside the first); tall ones
 * put the papan in front, below the cloth (a twin gawangan behind and above,
 * or beside it with small cells). The planner picks the largest cells, then
 * the smallest text scale whose letters are plenty on the shape's reference
 * canvas, then the papan width that frames everything largest.
 */

export interface PlacedFrame {
  look: FrameLook;
  at: { x: number; y: number; z: number };
}

export interface Plan {
  u: number;
  shape: Shape;
  frames: PlacedFrame[];
  panel: PanelLook;
  box: ScreenBox;
}

/** How one arrangement is tried: papan fit `k`, cell scale `g`, twin gawangan beside (not behind) on tall canvases. */
interface Option {
  k: number;
  g: number;
  side: boolean;
}

const SCALES = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.4];
/** Characters per papan line on wide canvases, and papan widths (times the gawangan's) on tall ones. */
const WIDE_CHARS = [24, 30, 38, 48];
const TALL_WIDTH = [1, 1.2, 1.45, 1.75];

const union = (boxes: ScreenBox[]): ScreenBox => ({
  sx0: Math.min(...map(boxes, "sx0")),
  sx1: Math.max(...map(boxes, "sx1")),
  sy0: Math.min(...map(boxes, "sy0")),
  sy1: Math.max(...map(boxes, "sy1")),
});

/** The cloths of a step: the main gawangan, and the twin of a question that hangs one. */
function clothsOf(spec: Spec, step: number): { cloth: ClothSpec; counts: Record<string, number> | null }[] {
  const s = spec.steps[step];
  const main = clothOf(spec, step);
  const counts = s.kind === "paint" && s.counts ? s.counts : null;
  const twin = s.kind === "ask" && s.twin ? [{ cloth: { cols: main.cols, rows: s.twin.rows, sign: s.twin.sign }, counts: null }] : [];
  return [{ cloth: main, counts }, ...twin];
}

const floorY = (l: FrameLook) => -l.ext.sy0 / UP + 0.2;

/** Gawangan side by side from x = 0, grids on one line. */
const inRow = (first: FrameLook, twin: FrameLook | undefined, y: number): PlacedFrame[] => [
  { look: first, at: { x: -first.ext.sx0, y, z: 0 } },
  ...(twin ? [{ look: twin, at: { x: first.ext.sx1 - first.ext.sx0 + 0.8 - twin.ext.sx0, y, z: 0 } }] : []),
];

const boxOf = (frames: PlacedFrame[]) => union(map(frames, (f) => placedBox(f.look, f.at.x, f.at.y, f.at.z)));

export function planAt(spec: Spec, labels: Labels, state: SessionState, shape: Shape, u: number, o: Option): Plan {
  const text = textFor(shape);
  const [first, twin] = map(clothsOf(spec, state.step), (c, i) => frameLook(c.cloth, c.counts, labels, text, u, i === 0, o.g));
  const lift = Math.max(floorY(first), twin ? floorY(twin) : 0);
  if (shape === "wide") {
    const frames = inRow(first, twin, lift);
    const fbox = boxOf(frames);
    const p = panelLook(spec, labels, state, text, u, { chars: WIDE_CHARS[o.k], compact: false });
    const y = Math.max(0.12, ((fbox.sy0 + fbox.sy1) / 2 + DEPTH * 0.3) / UP - p.h / 2);
    const panel = { ...p, at: { x: fbox.sx1 + 0.6 + p.w / 2, y, z: 0.3 } };
    return { u, shape, frames, panel, box: union([fbox, panelBox(panel)]) };
  }
  const row = o.side ? boxOf(inRow(first, twin, 0)) : null;
  const span = row ? row.sx1 - row.sx0 : Math.max(first.ext.sx1 - first.ext.sx0, twin ? twin.ext.sx1 - twin.ext.sx0 : 0);
  const p = panelLook(spec, labels, state, text, u, { width: span * TALL_WIDTH[o.k], compact: shape === "phone" });
  const panel = { ...p, at: { x: 0, y: 0.12, z: 1.6 } };
  const pTop = panelBox(panel).sy1;
  if (row) {
    const y = Math.max(lift, (pTop + 0.3 - row.sy0) / UP);
    const frames = map(inRow(first, twin, y), (f) => ({ ...f, at: { ...f.at, x: f.at.x - (row.sx0 + row.sx1) / 2 } }));
    return { u, shape, frames, panel, box: union([boxOf(frames), panelBox(panel)]) };
  }
  const y0 = Math.max(floorY(first), (pTop + 0.3 - first.ext.sy0) / UP);
  const top0 = placedBox(first, 0, y0, 0).sy1;
  const behind = (t: FrameLook): PlacedFrame => ({ look: t, at: { x: -(t.ext.sx0 + t.ext.sx1) / 2, y: Math.max(floorY(t), (top0 + 0.3 - t.ext.sy0 - DEPTH * 2.2) / UP), z: -2.2 } });
  const frames: PlacedFrame[] = [{ look: first, at: { x: -(first.ext.sx0 + first.ext.sx1) / 2, y: y0, z: 0 } }, ...(twin ? [behind(twin)] : [])];
  return { u, shape, frames, panel, box: union([boxOf(frames), panelBox(panel)]) };
}

/** Cell scales a step may use: cells are tapped while painting and reading, so only questions on tall canvases may shrink them. */
const cellScales = (spec: Spec, state: SessionState, shape: Shape) => (shape !== "wide" && spec.steps[state.step].kind === "ask" ? [1, 0.8, 0.6] : [1]);

/** The step's plan for a shape (see the file note). */
export function planFor(spec: Spec, labels: Labels, state: SessionState, shape: Shape): Plan {
  const ref = REFERENCE[shape];
  const ppu = (p: Plan) => pxPerUnit(p.box, ref.w, ref.h);
  const twin = clothsOf(spec, state.step).length > 1 && shape !== "wide";
  const atScale = (u: number, g: number) => {
    const tries = flatMap(range(WIDE_CHARS.length), (k) => map(twin ? [false, true] : [false], (side) => planAt(spec, labels, state, shape, u, { k, g, side })));
    const plan = maxBy(tries, ppu) ?? tries[0];
    return { plan, px: letterPx(TEXT_MIN * u, ppu(plan)) };
  };
  const all = flatMap(cellScales(spec, state, shape), (g) => map(SCALES, (u) => atScale(u, g)));
  const enough = all.find((s) => s.px >= ref.px);
  return (enough ?? maxBy(all, "px") ?? all[0]).plan;
}
